
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const initialFormData = {
    fullName: "",
    email: "",
    mobile: "",
    city: "",
    address: "",
    businessName: "",
    category: "",
    otherCategory: "",
    description: "",
    website: "",
    instagram: "",
    membershipPlan: "",
    password: "",
    confirmPassword: "",
};

const DRAFT_KEY = "wbcRegistrationDraft";
const TERMS_READ_KEY = "wbcTermsRead";
const PRIVACY_READ_KEY = "wbcPrivacyRead";
const RETURN_KEY = "wbcReturnFromTerms";

const DB_NAME = "wbc-registration-drafts";
const STORE_NAME = "drafts";
const IMAGE_KEY = "registration-images";

const validPlans = ["Starter", "Growth", "Premium"];

let memoryImages = [];

function openDraftDB() {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === "undefined") {
            reject(new Error("IndexedDB is not available."));
            return;
        }

        // Version 2: ensure the object store uses the correct keyPath
        const request = indexedDB.open(DB_NAME, 2);

        request.onupgradeneeded = () => {
            const db = request.result;
            const transaction = request.transaction;

            if (db.objectStoreNames.contains(STORE_NAME)) {
                const store = transaction.objectStore(STORE_NAME);

                // Existing store with no keyPath: recreate it safely
                if (store.keyPath !== "id") {
                    db.deleteObjectStore(STORE_NAME);
                    db.createObjectStore(STORE_NAME, {
                        keyPath: "id",
                    });
                }
            } else {
                db.createObjectStore(STORE_NAME, {
                    keyPath: "id",
                });
            }
        };

        request.onsuccess = () => {
            const db = request.result;

            db.onversionchange = () => {
                db.close();
            };

            resolve(db);
        };

        request.onerror = () => reject(request.error);

        request.onblocked = () => {
            reject(new Error("IndexedDB open request was blocked."));
        };
    });
}

async function saveDraftImages(files) {
    memoryImages = [...files];

    const savedFiles = await Promise.all(
        files.map(async (file) => ({
            name: file.name,
            type: file.type,
            lastModified: file.lastModified,
            buffer: await file.arrayBuffer(),
        }))
    );

    const db = await openDraftDB();

    return new Promise((resolve, reject) => {
        let transaction;

        try {
            transaction = db.transaction(STORE_NAME, "readwrite");

            const store = transaction.objectStore(STORE_NAME);

            // keyPath is "id", so id is included in the object
            store.put({
                id: IMAGE_KEY,
                files: savedFiles,
            });

            transaction.oncomplete = () => {
                db.close();
                resolve();
            };

            transaction.onerror = () => {
                db.close();
                reject(transaction.error);
            };

            transaction.onabort = () => {
                db.close();
                reject(transaction.error);
            };
        } catch (error) {
            db.close();
            reject(error);
        }
    });
}

async function loadDraftImages() {
    const db = await openDraftDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readonly");
        const request = transaction.objectStore(STORE_NAME).get(IMAGE_KEY);

        request.onsuccess = () => {
            const savedFiles = request.result?.files || [];

            const restoredFiles = savedFiles.map(
                (item) =>
                    new File([item.buffer], item.name, {
                        type: item.type,
                        lastModified: item.lastModified,
                    })
            );

            resolve(restoredFiles);
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };

        transaction.oncomplete = () => {
            db.close();
        };

        transaction.onabort = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

async function clearDraftImages() {
    memoryImages = [];

    try {
        const db = await openDraftDB();

        await new Promise((resolve) => {
            const transaction = db.transaction(STORE_NAME, "readwrite");

            transaction.objectStore(STORE_NAME).delete(IMAGE_KEY);

            transaction.oncomplete = () => {
                db.close();
                resolve();
            };

            transaction.onerror = () => {
                db.close();
                resolve();
            };

            transaction.onabort = () => {
                db.close();
                resolve();
            };
        });
    } catch (error) {
        console.error("Unable to clear images:", error);
    }
}

async function clearAllDrafts() {
    try {
        sessionStorage.removeItem(DRAFT_KEY);
        sessionStorage.removeItem(TERMS_READ_KEY);
        sessionStorage.removeItem(PRIVACY_READ_KEY);
        sessionStorage.removeItem(RETURN_KEY);
    } catch (error) {
        console.error("Unable to clear session draft:", error);
    }

    await clearDraftImages();
}

export default function RegisterPage() {
    const router = useRouter();

    const [formData, setFormData] = useState(initialFormData);
    const [businessImages, setBusinessImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);

    const [termsRead, setTermsRead] = useState(false);
    const [privacyRead, setPrivacyRead] = useState(false);

    const [termsAccepted, setTermsAccepted] = useState(false);
    const [privacyAccepted, setPrivacyAccepted] = useState(false);

    const [draftLoaded, setDraftLoaded] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isOpeningTerms = useRef(false);

    useEffect(() => {
        let cancelled = false;

        async function initializeRegistration() {
            let restored = null;

            const urlParams = new URLSearchParams(window.location.search);
            const requestedPlan = urlParams.get("plan");

            const selectedPlan = validPlans.includes(requestedPlan)
                ? requestedPlan
                : "";

            try {
                if (sessionStorage.getItem(RETURN_KEY) === "true") {
                    let parsedDraft = null;

                    try {
                        const rawDraft = sessionStorage.getItem(DRAFT_KEY);
                        parsedDraft = rawDraft ? JSON.parse(rawDraft) : null;
                    } catch {
                        parsedDraft = null;
                    }

                    let images = [];

                    try {
                        images = await loadDraftImages();
                    } catch (error) {
                        console.error("Unable to load saved images:", error);
                    }

                    if (images.length === 0 && memoryImages.length > 0) {
                        images = [...memoryImages];
                    }

                    restored = {
                        formData: {
                            ...initialFormData,
                            ...(parsedDraft?.formData || {}),
                            membershipPlan:
                                selectedPlan ||
                                parsedDraft?.formData?.membershipPlan ||
                                "",
                            password: "",
                            confirmPassword: "",
                        },
                        privacyAccepted: Boolean(parsedDraft?.privacyAccepted),
                        termsRead:
                            Boolean(parsedDraft?.termsRead) ||
                            sessionStorage.getItem(TERMS_READ_KEY) === "true",
                        privacyRead:
                            sessionStorage.getItem(PRIVACY_READ_KEY) === "true",
                        images,
                    };
                }
            } catch (error) {
                console.error("Registration restore error:", error);
                restored = null;
            }

            if (cancelled) return;

            if (restored) {
                setFormData(restored.formData);
                setPrivacyAccepted(restored.privacyAccepted);
                setTermsRead(restored.termsRead);
                setPrivacyRead(restored.privacyRead);
                setTermsAccepted(false);
                setBusinessImages(restored.images);

                await clearAllDrafts();
            } else {
                await clearAllDrafts();

                if (cancelled) return;

                setFormData({
                    ...initialFormData,
                    membershipPlan: selectedPlan,
                });

                setBusinessImages([]);
                setTermsRead(false);
                setPrivacyRead(false);
                setTermsAccepted(false);
                setPrivacyAccepted(false);
            }

            if (!cancelled) {
                setDraftLoaded(true);
            }
        }

        initializeRegistration();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const previews = businessImages.map((file) =>
            URL.createObjectURL(file)
        );

        setImagePreviews(previews);

        return () => {
            previews.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [businessImages]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const saveRegistrationDraft = async () => {
        const safeFormData = { ...formData };

        delete safeFormData.password;
        delete safeFormData.confirmPassword;

        sessionStorage.setItem(
            DRAFT_KEY,
            JSON.stringify({
                formData: safeFormData,
                privacyAccepted,
                termsRead,
            })
        );

        sessionStorage.setItem(TERMS_READ_KEY, String(termsRead));
        sessionStorage.setItem(PRIVACY_READ_KEY, String(privacyRead));

        try {
            await saveDraftImages(businessImages);
        } catch (error) {
            console.error("Unable to save image draft:", error);

            // Continue navigation even if image storage fails
            alert(
                "Your form details are saved, but images could not be saved. Please upload them again if needed."
            );
        }

        sessionStorage.setItem(RETURN_KEY, "true");
    };

    const handleOpenTerms = async (event) => {
        event.preventDefault();

        if (!draftLoaded || isOpeningTerms.current) return;

        isOpeningTerms.current = true;

        try {
            await saveRegistrationDraft();
            router.push("/terms");
        } catch (error) {
            console.error("Unable to save registration draft:", error);
            alert("Unable to save your form details. Please try again.");
            isOpeningTerms.current = false;
        }
    };

    const handleOpenPrivacy = async (event) => {
        event.preventDefault();

        if (!draftLoaded || isOpeningTerms.current) return;

        isOpeningTerms.current = true;

        try {
            await saveRegistrationDraft();
            router.push("/privacy");
        } catch (error) {
            console.error("Unable to save registration draft:", error);
            alert("Unable to save your form details. Please try again.");
            isOpeningTerms.current = false;
        }
    };

    const handleImageChange = (event) => {
        const selectedFiles = Array.from(event.target.files || []);

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        const validFiles = selectedFiles.filter((file) =>
            allowedTypes.includes(file.type)
        );

        if (validFiles.length !== selectedFiles.length) {
            alert("Please upload only JPG, PNG or WEBP images.");
        }

        const remainingSlots = 5 - businessImages.length;

        if (remainingSlots <= 0) {
            alert("You can upload a maximum of 5 images.");
            event.target.value = "";
            return;
        }

        const filesToAdd = validFiles.slice(0, remainingSlots);

        if (validFiles.length > remainingSlots) {
            alert("You can upload a maximum of 5 images.");
        }

        setBusinessImages((previous) => [
            ...previous,
            ...filesToAdd,
        ]);

        event.target.value = "";
    };

    const removeImage = (index) => {
        setBusinessImages((previous) =>
            previous.filter((_, imageIndex) => imageIndex !== index)
        );
    };

    // REGISTRATION API CONNECTION
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        if (formData.password.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        if (!formData.category) {
            alert("Please select a business category.");
            return;
        }

        if (
            formData.category === "Other" &&
            !formData.otherCategory.trim()
        ) {
            alert("Please enter your business category.");
            return;
        }

        if (!termsRead || !termsAccepted) {
            alert("Please read and accept the Terms & Conditions.");
            return;
        }

        if (!privacyRead || !privacyAccepted) {
            alert("Please read and accept the Privacy Policy.");
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...formData,
                    termsAccepted,
                    privacyAccepted,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.message || "Registration failed.");
                return;
            }

            alert(result.message || "Registration successful!");

            await clearAllDrafts();

            router.replace("/payment");
            return;

        } catch (error) {
            console.error("Registration Error:", error);
            alert("Unable to connect to the server. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#a34f75] focus:ring-4 focus:ring-[#a34f75]/10";

    const labelClass =
        "mb-2 block text-sm font-semibold text-gray-700";

    const sectionClass =
        "rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7";

    const plans = [
        {
            name: "Starter",
            price: "₹999",
            description: "For growing businesses",
        },
        {
            name: "Growth",
            price: "₹1,999",
            description: "For expanding businesses",
            popular: true,
        },
        {
            name: "Premium",
            price: "₹3,999",
            description: "For established businesses",
        },
    ];

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#fff8fb] px-4 py-8 sm:py-12">
                <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">

                    {/* LEFT WELCOME PANEL */}
                    <aside className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#542642] via-[#713451] to-[#a34f75] p-7 text-white shadow-xl sm:p-10 lg:sticky lg:top-24">
                        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[35px] border-white/5" />
                        <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-white/5" />

                        <div className="relative z-10">
                            <p className="text-sm font-bold uppercase tracking-[3px] text-pink-200">
                                Women Business Club
                            </p>

                            <div className="mt-10">
                                <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold">
                                    Be a part of something bigger
                                </span>

                                <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl">
                                    Your Business.
                                    <br />
                                    Your Community.
                                    <br />
                                    Your Growth.
                                </h1>

                                <p className="mt-6 max-w-md leading-7 text-pink-100">
                                    Join a community where women entrepreneurs
                                    connect, collaborate and grow together.
                                    Build meaningful relationships and take
                                    your business forward.
                                </p>
                            </div>

                            <div className="mt-10 space-y-5">
                                {[
                                    {
                                        title: "Connect",
                                        description: "Meet entrepreneurs and build valuable relationships.",
                                    },
                                    {
                                        title: "Collaborate",
                                        description: "Discover opportunities and work together.",
                                    },
                                    {
                                        title: "Grow",
                                        description: "Learn, showcase and expand your business.",
                                    },
                                ].map((item) => (
                                    <div key={item.title} className="flex gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-lg">
                                            ✓
                                        </div>

                                        <div>
                                            <h3 className="font-bold">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1 text-sm text-pink-100">
                                                {item.description}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-10 rounded-2xl border border-white/20 bg-white/10 p-5">
                                <p className="text-lg font-semibold">
                                    Every great business starts with a step.
                                </p>
                                <p className="mt-2 text-sm text-pink-100">
                                    Take yours today. Become a member of our community.
                                </p>
                            </div>

                            <p className="mt-8 text-xs text-pink-200">
                                Empowering women entrepreneurs through community.
                            </p>
                        </div>
                    </aside>

                    {/* RIGHT REGISTRATION FORM */}
                    <div className="min-w-0">
                        <div className="mb-7">
                            <p className="text-xs font-bold uppercase tracking-[3px] text-[#a34f75]">
                                Become a Member
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
                                Create Your Account
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-gray-600">
                                Complete the form below to join Women Business Club.
                                Please provide your personal and business details.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* PERSONAL DETAILS */}
                            <section className={sectionClass}>
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff0f5] text-xl text-[#a34f75]">
                                        ♙
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">
                                            Personal Details
                                        </h2>
                                        <p className="text-xs text-gray-500">
                                            Tell us about yourself.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className={labelClass}>Full Name *</label>
                                        <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} placeholder="Enter your full name" className={inputClass} required />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Email Address *</label>
                                        <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter your email" className={inputClass} required />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Mobile Number *</label>
                                        <input type="tel" name="mobile" value={formData.mobile} onChange={handleChange} placeholder="Enter mobile number" className={inputClass} required />
                                    </div>

                                    <div>
                                        <label className={labelClass}>City *</label>
                                        <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="Enter your city" className={inputClass} required />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>Full Address *</label>
                                        <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Enter your complete address" rows={3} className={inputClass} required />
                                    </div>
                                </div>
                            </section>

                            {/* BUSINESS DETAILS */}
                            <section className={sectionClass}>
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff0f5] text-xl text-[#a34f75]">
                                        ♧
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Business Details</h2>
                                        <p className="text-xs text-gray-500">Introduce your business.</p>
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <label className={labelClass}>Business Name *</label>
                                        <input type="text" name="businessName" value={formData.businessName} onChange={handleChange} placeholder="Enter your business name" className={inputClass} required />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Business Category *</label>
                                        <select name="category" value={formData.category} onChange={handleChange} className={inputClass} required>
                                            <option value="">Select your business category</option>
                                            <option value="Food & Beverages">Food & Beverages</option>
                                            <option value="Fashion & Boutique">Fashion & Boutique</option>
                                            <option value="Beauty & Wellness">Beauty & Wellness</option>
                                            <option value="Jewellery & Accessories">Jewellery & Accessories</option>
                                            <option value="Arts & Crafts">Arts & Crafts</option>
                                            <option value="Education & Tutoring">Education & Tutoring</option>
                                            <option value="Digital Services">Digital Services</option>
                                            <option value="Home Decor">Home Decor</option>
                                            <option value="Gifting">Gifting</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    {formData.category === "Other" && (
                                        <div>
                                            <label className={labelClass}>Enter Your Business Category *</label>
                                            <input type="text" name="otherCategory" value={formData.otherCategory} onChange={handleChange} placeholder="Enter your category" className={inputClass} required />
                                        </div>
                                    )}

                                    <div>
                                        <label className={labelClass}>Business Description *</label>
                                        <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Describe your business and products or services" rows={4} className={inputClass} required />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Website <span className="font-normal text-gray-400">(Optional)</span></label>
                                        <input type="url" name="website" value={formData.website} onChange={handleChange} placeholder="https://example.com" className={inputClass} />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Instagram Profile <span className="font-normal text-gray-400">(Optional)</span></label>
                                        <input type="text" name="instagram" value={formData.instagram} onChange={handleChange} placeholder="@yourbusiness" className={inputClass} />
                                    </div>
                                </div>
                            </section>

                            {/* BUSINESS PHOTOS */}
                            <section className={sectionClass}>
                                <div className="mb-5">
                                    <h2 className="text-lg font-bold text-gray-900">Business / Product Photos</h2>
                                    <p className="mt-1 text-sm text-gray-500">Showcase your products or services with up to 5 images.</p>
                                </div>

                                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d9a7bd] bg-[#fff8fb] px-5 py-9 text-center transition hover:border-[#a34f75] hover:bg-[#fff0f5]">
                                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f9e5ee] text-3xl text-[#a34f75]">+</span>
                                    <span className="mt-3 font-semibold text-gray-800">Upload Business Photos</span>
                                    <span className="mt-1 text-xs text-gray-500">JPG, PNG or WEBP</span>

                                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImageChange} className="hidden" />
                                </label>

                                {imagePreviews.length > 0 && (
                                    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                                        {imagePreviews.map((preview, index) => (
                                            <div key={`${index}-${businessImages[index]?.name}`} className="relative">
                                                <img src={preview} alt={`Business photo ${index + 1}`} className="h-28 w-full rounded-xl border border-gray-200 object-cover" />

                                                <button type="button" onClick={() => removeImage(index)} className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white shadow" aria-label="Remove image">
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <p className="mt-3 text-xs text-gray-500">{businessImages.length} of 5 images selected</p>
                            </section>

                            {/* MEMBERSHIP PLAN */}
                            <section className={sectionClass}>
                                <div className="mb-6">
                                    <h2 className="text-lg font-bold text-gray-900">Choose Your Membership Plan</h2>
                                    <p className="mt-1 text-sm text-gray-500">Select the plan that suits your business needs.</p>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-3">
                                    {plans.map((plan) => (
                                        <label key={plan.name} className={`relative cursor-pointer rounded-2xl border-2 p-5 transition ${formData.membershipPlan === plan.name ? "border-[#a34f75] bg-[#fff4f8] shadow-md" : "border-gray-200 bg-white hover:border-[#d9a7bd]"}`}>
                                            {plan.popular && (
                                                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#a34f75] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">Popular</span>
                                            )}

                                            <input type="radio" name="membershipPlan" value={plan.name} checked={formData.membershipPlan === plan.name} onChange={handleChange} className="accent-[#a34f75]" required />

                                            <h3 className="mt-3 font-bold text-gray-900">{plan.name}</h3>

                                            <p className="mt-2 text-2xl font-bold text-[#a34f75]">
                                                {plan.price}
                                                <span className="text-xs font-normal text-gray-500">/year</span>
                                            </p>

                                            <p className="mt-2 text-xs text-gray-500">{plan.description}</p>
                                        </label>
                                    ))}
                                </div>
                            </section>

                            {/* ACCOUNT DETAILS */}
                            <section className={sectionClass}>
                                <div className="mb-6">
                                    <h2 className="text-lg font-bold text-gray-900">Account Details</h2>
                                    <p className="mt-1 text-sm text-gray-500">Create a secure password for your account.</p>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className={labelClass}>Password *</label>
                                        <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Minimum 8 characters" minLength={8} className={inputClass} required />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Confirm Password *</label>
                                        <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Re-enter your password" minLength={8} className={inputClass} required />
                                    </div>
                                </div>
                            </section>

                            {/* AGREEMENT */}
                            <section className={sectionClass}>
                                <h2 className="text-lg font-bold text-gray-900">Agreement</h2>

                                <div className="mt-6 space-y-6">
                                    <div>
                                        <label className="flex items-start gap-3 text-sm leading-6 text-gray-700">
                                            <input type="checkbox" checked={termsAccepted} disabled={!termsRead} onChange={(event) => setTermsAccepted(event.target.checked)} className="mt-1 h-4 w-4 accent-[#a34f75] disabled:cursor-not-allowed disabled:opacity-40" required />

                                            <span>
                                                I have read and agree to the{" "}
                                                <Link href="/terms" onClick={handleOpenTerms} className="font-semibold text-[#a34f75] underline">
                                                    Terms & Conditions
                                                </Link>.
                                            </span>
                                        </label>

                                        {!termsRead && <p className="ml-7 mt-2 text-xs text-red-600">Please open and read the Terms & Conditions before accepting.</p>}

                                        {termsRead && <p className="ml-7 mt-2 text-xs text-green-700">Terms & Conditions have been read. You can now accept them.</p>}
                                    </div>

                                    <div>
                                        <label className="flex items-start gap-3 text-sm leading-6 text-gray-700">
                                            <input type="checkbox" checked={privacyAccepted} disabled={!privacyRead} onChange={(event) => setPrivacyAccepted(event.target.checked)} className="mt-1 h-4 w-4 accent-[#a34f75] disabled:cursor-not-allowed disabled:opacity-40" required />

                                            <span>
                                                I have read and agree to the{" "}
                                                <Link href="/privacy" onClick={handleOpenPrivacy} className="font-semibold text-[#a34f75] underline">
                                                    Privacy Policy
                                                </Link>.
                                            </span>
                                        </label>

                                        {!privacyRead && <p className="ml-7 mt-2 text-xs text-red-600">Please open and read the Privacy Policy before accepting.</p>}

                                        {privacyRead && <p className="ml-7 mt-2 text-xs text-green-700">Privacy Policy have been read. You can now accept them.</p>}
                                    </div>
                                </div>
                            </section>

                            {/* SUBMIT */}
                            <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
                                <button
                                    type="submit"
                                    disabled={!draftLoaded || isSubmitting}
                                    className="w-full rounded-xl bg-[#a34f75] px-8 py-4 font-bold text-white shadow-lg shadow-[#a34f75]/20 transition hover:-translate-y-0.5 hover:bg-[#873d60] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-64"
                                >
                                    {isSubmitting ? "Creating Account..." : "Create Account"}
                                </button>

                                <p className="mt-5 text-sm text-gray-500">
                                    Already have an account?{" "}
                                    <Link href="/login" className="font-semibold text-[#a34f75] hover:underline">
                                        Login
                                    </Link>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}

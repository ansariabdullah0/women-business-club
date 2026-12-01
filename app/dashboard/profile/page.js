
"use client";

import { useEffect, useState } from "react";

const initialProfile = {
    fullName: "",
    email: "",
    phone: "",
    businessName: "",
    category: "",
    city: "",
    website: "",
    instagram: "",
    linkedin: "",
    facebook: "",
    whatsapp: "",
    address: "",
    state: "",
    pincode: "",
    about: "",
    products: "",
    services: "",
    priceRange: "",
    businessVerificationStatus: "Pending",
};

const initialPrivacy = {
    showPhone: false,
    showEmail: false,
    showBusiness: true,
    showCity: true,
};

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_GALLERY_IMAGES = 8;

function getProfileImageUrl(imageId) {
    return `/api/profile/images?id=${encodeURIComponent(imageId)}`;
}

function getUploadedImageId(image) {
    if (typeof image === "string") return image;

    const id = image?.id || image?._id || image?.fileId || image?.imageId;
    return id ? String(id) : "";
}

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a34f75] focus:ring-2 focus:ring-[#a34f75]/10 disabled:bg-gray-50 disabled:text-gray-500";

function SectionHeading({ title, description }) {
    return (
        <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-[#512d40]">{title}</h2>
            <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
    );
}

function Field({
    label,
    name,
    value,
    onChange,
    editing,
    type = "text",
    placeholder = "",
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                disabled={!editing}
                placeholder={placeholder}
                className={inputClass}
            />
        </div>
    );
}

export default function ProfilePage() {
    const [isEditing, setIsEditing] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [profile, setProfile] = useState(initialProfile);
    const [savedProfile, setSavedProfile] = useState(initialProfile);

    // Existing images saved in MongoDB/GridFS
    const [profilePhotoId, setProfilePhotoId] = useState("");
    const [galleryImageIds, setGalleryImageIds] = useState([]);

    // Newly selected images
    const [selectedProfilePhoto, setSelectedProfilePhoto] = useState(null);
    const [selectedGalleryFiles, setSelectedGalleryFiles] = useState([]);

    // Temporary image previews
    const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
    const [galleryPreviews, setGalleryPreviews] = useState([]);

    const [privacy, setPrivacy] = useState(initialPrivacy);
    const [savedPrivacy, setSavedPrivacy] = useState(initialPrivacy);

    // Load profile from MongoDB
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setIsLoading(true);

                const response = await fetch("/api/profile");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load profile.");
                }

                const member = data.member;

                const loadedProfile = {
                    ...initialProfile,
                    fullName: member.fullName || "",
                    email: member.email || "",
                    phone: member.mobile || "",
                    businessName: member.businessName || "",
                    category: member.category || "",
                    city: member.city || "",
                    address: member.address || "",
                    website: member.website || "",
                    instagram: member.instagram || "",
                    linkedin: member.linkedin || "",
                    facebook: member.facebook || "",
                    whatsapp: member.whatsapp || "",
                    state: member.state || "",
                    pincode: member.pincode || "",
                    about: member.about || "",
                    products: member.products || "",
                    services: member.services || "",
                    priceRange: member.priceRange || "",
                    businessVerificationStatus:
                        member.businessVerificationStatus || "Pending",
                };

                const loadedPrivacy = {
                    ...initialPrivacy,
                    ...(member.privacy || {}),
                };

                setProfile(loadedProfile);
                setSavedProfile(loadedProfile);

                setPrivacy(loadedPrivacy);
                setSavedPrivacy(loadedPrivacy);

                setProfilePhotoId(member.profilePhotoId || "");

                setGalleryImageIds(
                    Array.isArray(member.galleryImageIds)
                        ? member.galleryImageIds.map(String)
                        : []
                );

            } catch (error) {
                setMessage(error.message || "Unable to load profile.");
                setMessageType("error");
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Profile photo preview
    useEffect(() => {
        if (!selectedProfilePhoto) {
            setProfilePhotoPreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(selectedProfilePhoto);

        setProfilePhotoPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [selectedProfilePhoto]);

    // Gallery image previews
    useEffect(() => {
        const previewUrls = selectedGalleryFiles.map((file) =>
            URL.createObjectURL(file)
        );

        setGalleryPreviews(previewUrls);

        return () => {
            previewUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [selectedGalleryFiles]);

    // Handle profile fields
    const handleChange = (event) => {
        const { name, value } = event.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Handle privacy checkboxes
    const handlePrivacyChange = (event) => {
        const { name, checked } = event.target;

        setPrivacy((previous) => ({
            ...previous,
            [name]: checked,
        }));
    };

    // Upload images to MongoDB GridFS
    const uploadImages = async (type, files) => {
        const formData = new FormData();

        formData.append("type", type);

        files.forEach((file) => {
            formData.append("files", file);
        });

        const response = await fetch("/api/profile/images", {
            method: "POST",
            body: formData,
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.message ||
                (type === "profilePhoto"
                    ? "Unable to upload profile photo."
                    : "Unable to upload business gallery images.")
            );
        }

        return Array.isArray(data.images) ? data.images : [];
    };

    // Save profile and images
    const handleSave = async (event) => {
        event.preventDefault();

        try {
            setIsSaving(true);
            setMessage("");

            // 1. Save text fields and privacy settings
            const response = await fetch("/api/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    fullName: profile.fullName,
                    mobile: profile.phone,
                    city: profile.city,
                    address: profile.address,
                    businessName: profile.businessName,
                    category: profile.category,

                    instagram: profile.instagram,
                    linkedin: profile.linkedin,
                    facebook: profile.facebook,
                    whatsapp: profile.whatsapp,

                    website: profile.website,
                    about: profile.about,

                    products: profile.products,
                    services: profile.services,
                    priceRange: profile.priceRange,

                    state: profile.state,
                    pincode: profile.pincode,

                    privacy: privacy,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Unable to update profile.");
            }

            // Update verification status when business details change
            const updatedProfile = {
                ...profile,
                businessVerificationStatus: data.verificationReset
                    ? "Pending"
                    : profile.businessVerificationStatus,
            };

            setProfile(updatedProfile);
            setSavedProfile(updatedProfile);
            setSavedPrivacy({ ...privacy });

            // 2. Upload profile photo
            if (selectedProfilePhoto) {
                const uploadedImages = await uploadImages("profilePhoto", [
                    selectedProfilePhoto,
                ]);

                const uploadedId = getUploadedImageId(uploadedImages[0]);

                if (!uploadedId) {
                    throw new Error(
                        "Profile photo was uploaded but its image ID was not returned. Please reload your profile."
                    );
                }

                setProfilePhotoId(uploadedId);
                setSelectedProfilePhoto(null);
            }

            // 3. Upload gallery images
            if (selectedGalleryFiles.length > 0) {
                const uploadedImages = await uploadImages(
                    "gallery",
                    selectedGalleryFiles
                );

                const uploadedIds = uploadedImages
                    .map(getUploadedImageId)
                    .filter(Boolean);

                if (uploadedIds.length !== selectedGalleryFiles.length) {
                    throw new Error(
                        "Some gallery image IDs were not returned. Please reload your profile to check uploaded images."
                    );
                }

                setGalleryImageIds((previous) => [
                    ...previous,
                    ...uploadedIds,
                ]);

                setSelectedGalleryFiles([]);
            }

            setIsEditing(false);

            setMessage(
                data.verificationReset
                    ? "Profile updated. Your changed business details are pending admin re-verification."
                    : "Profile and images saved successfully."
            );

            setMessageType("success");

        } catch (error) {
            setMessage(error.message || "Unable to save profile.");
            setMessageType("error");
        } finally {
            setIsSaving(false);
        }
    };

    // Cancel editing
    const handleCancel = () => {
        setProfile({ ...savedProfile });
        setPrivacy({ ...savedPrivacy });

        setSelectedProfilePhoto(null);
        setSelectedGalleryFiles([]);

        setIsEditing(false);
        setMessage("");
    };

    // Select profile photo
    const handlePhoto = (event) => {
        const file = event.target.files?.[0];

        event.target.value = "";

        if (!file) return;

        if (!allowedImageTypes.includes(file.type)) {
            setMessage("Please choose a JPG, PNG or WEBP profile photo.");
            setMessageType("error");
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setMessage("Profile photo must be 5 MB or smaller.");
            setMessageType("error");
            return;
        }

        setMessage("");
        setSelectedProfilePhoto(file);
    };

    // Select gallery images
    const handleGallery = (event) => {
        const files = Array.from(event.target.files || []);

        event.target.value = "";

        if (files.length === 0) return;

        const validFiles = files.filter((file) =>
            allowedImageTypes.includes(file.type)
        );

        const sizeValidFiles = validFiles.filter(
            (file) => file.size <= MAX_IMAGE_SIZE
        );

        const remainingSlots =
            MAX_GALLERY_IMAGES -
            galleryImageIds.length -
            selectedGalleryFiles.length;

        if (validFiles.length !== files.length) {
            setMessage("Only JPG, PNG and WEBP images are allowed.");
            setMessageType("error");
        } else if (sizeValidFiles.length !== validFiles.length) {
            setMessage("Each gallery image must be 5 MB or smaller.");
            setMessageType("error");
        } else {
            setMessage("");
        }

        if (remainingSlots <= 0) {
            setMessage("You can save a maximum of 8 gallery images.");
            setMessageType("error");
            return;
        }

        const filesToAdd = sizeValidFiles.slice(0, remainingSlots);

        if (filesToAdd.length < sizeValidFiles.length) {
            setMessage(
                "Only 8 gallery images can be saved. Extra files were not added."
            );
            setMessageType("error");
        }

        if (filesToAdd.length > 0) {
            setSelectedGalleryFiles((previous) => [
                ...previous,
                ...filesToAdd,
            ]);
        }
    };

    const startEditing = () => {
        setMessage("");
        setIsEditing(true);
    };

    const displayedProfilePhoto =
        profilePhotoPreview ||
        (profilePhotoId ? getProfileImageUrl(profilePhotoId) : "");

    const verificationStatus =
        profile.businessVerificationStatus || "Pending";

    const verificationStyle =
        verificationStatus === "Verified"
            ? "bg-green-50 text-green-700"
            : verificationStatus === "Rejected"
                ? "bg-red-50 text-red-700"
                : "bg-amber-50 text-amber-700";

    const verificationMessage =
        verificationStatus === "Verified"
            ? "Your business has been verified by the admin."
            : verificationStatus === "Rejected"
                ? "Your business verification was rejected. Please contact support."
                : "Your business is waiting for admin verification.";

    if (isLoading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-sm font-medium text-gray-500">
                    Loading your profile...
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl space-y-8">

            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold text-[#a34f75]">
                        MEMBER AREA
                    </p>

                    <h1 className="mt-1 text-3xl font-bold text-[#512d40]">
                        My Profile
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Manage your personal and business information.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={() => setShowPreview(!showPreview)}
                        className="rounded-xl border border-[#8b4565] px-4 py-3 text-sm font-semibold text-[#8b4565] transition hover:bg-[#f8edf2]"
                    >
                        {showPreview ? "Hide Preview" : "Public Profile Preview"}
                    </button>

                    {!isEditing && (
                        <button
                            type="button"
                            onClick={startEditing}
                            className="rounded-xl bg-[#8b4565] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#713650]"
                        >
                            Edit Profile
                        </button>
                    )}
                </div>
            </div>

            {/* Success / Error Message */}
            {message && (
                <div
                    className={`rounded-xl border p-4 text-sm ${messageType === "error"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-green-200 bg-green-50 text-green-700"
                        }`}
                >
                    {message}
                </div>
            )}

            {/* Public Profile Preview */}
            {showPreview && (
                <div className="rounded-2xl border border-[#ead6e0] bg-white p-6 shadow-sm">
                    <p className="mb-4 text-xs font-bold uppercase tracking-wider text-[#a34f75]">
                        Public Profile Preview
                    </p>

                    <h2 className="text-xl font-bold text-[#512d40]">
                        {profile.fullName || "Your Name"}
                    </h2>

                    {privacy.showBusiness && (
                        <p className="mt-1 text-sm text-gray-600">
                            {profile.businessName || "Your Business"}
                        </p>
                    )}

                    {privacy.showCity && profile.city && (
                        <p className="mt-2 text-sm text-gray-500">
                            {profile.city}
                        </p>
                    )}

                    {privacy.showEmail && (
                        <p className="mt-2 text-sm text-gray-500">
                            {profile.email}
                        </p>
                    )}

                    {privacy.showPhone && (
                        <p className="mt-1 text-sm text-gray-500">
                            {profile.phone}
                        </p>
                    )}

                    <p className="mt-4 text-sm text-gray-600">
                        {profile.about ||
                            "Your business description will appear here."}
                    </p>

                    <p className="mt-4 text-xs text-gray-400">
                        This is a local preview, not a published directory profile.
                    </p>
                </div>
            )}

            <form onSubmit={handleSave} className="space-y-6">

                {/* 1. Personal Information */}
                <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">
                    <SectionHeading
                        title="1. Personal Information"
                        description="Your basic member details and profile photo."
                    />

                    <div className="mb-6 flex flex-wrap items-center gap-5">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f8edf2] text-[#8b4565]">
                            {displayedProfilePhoto ? (
                                <img
                                    src={displayedProfilePhoto}
                                    alt="Member profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <svg
                                    width="34"
                                    height="34"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                                </svg>
                            )}
                        </div>

                        <div>
                            <p className="font-semibold text-[#512d40]">
                                Profile Photo
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                {selectedProfilePhoto?.name ||
                                    (profilePhotoId
                                        ? "Profile photo saved"
                                        : "No photo uploaded")}
                            </p>

                            {isEditing && (
                                <label className="mt-2 inline-block cursor-pointer text-sm font-semibold text-[#a34f75] hover:underline">
                                    Choose Photo

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handlePhoto}
                                        disabled={isSaving}
                                        className="hidden"
                                    />
                                </label>
                            )}
                        </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label="Full Name"
                            name="fullName"
                            value={profile.fullName}
                            onChange={handleChange}
                            editing={isEditing}
                        />

                        <Field
                            label="Email Address"
                            name="email"
                            type="email"
                            value={profile.email}
                            onChange={handleChange}
                            editing={false}
                        />

                        <Field
                            label="Phone Number"
                            name="phone"
                            type="tel"
                            value={profile.phone}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="Enter phone number"
                        />
                    </div>
                </section>

                {/* 2. Business Information */}
                <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">
                    <SectionHeading
                        title="2. Business Information"
                        description="Tell the community about your business."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label="Business Name"
                            name="businessName"
                            value={profile.businessName}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="Enter business name"
                        />

                        <Field
                            label="Business Category"
                            name="category"
                            value={profile.category}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="e.g. Fashion, Food, Technology"
                        />

                        <Field
                            label="Business Website"
                            name="website"
                            type="url"
                            value={profile.website}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="https://example.com"
                        />
                    </div>

                    <div className="mt-5">
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            About Your Business
                        </label>

                        <textarea
                            name="about"
                            value={profile.about}
                            onChange={handleChange}
                            disabled={!isEditing}
                            rows={5}
                            placeholder="Describe your business..."
                            className={inputClass}
                        />
                    </div>
                </section>

                {/* 3. Products, Services and Pricing */}
                <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">
                    <SectionHeading
                        title="3. Products, Services & Pricing"
                        description="Tell visitors what your business offers and its approximate price range."
                    />

                    <div className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Products
                            </label>

                            <textarea
                                name="products"
                                value={profile.products}
                                onChange={handleChange}
                                disabled={!isEditing}
                                rows={4}
                                placeholder={"Enter your products, one per line.\nExample:\nHandmade Jewellery\nGift Hampers\nCustom Accessories"}
                                className={inputClass}
                            />

                            <p className="mt-1 text-xs text-gray-400">
                                You can enter multiple products, one per line.
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Services
                            </label>

                            <textarea
                                name="services"
                                value={profile.services}
                                onChange={handleChange}
                                disabled={!isEditing}
                                rows={4}
                                placeholder={"Enter your services, one per line.\nExample:\nCustom Designing\nConsultation\nHome Delivery"}
                                className={inputClass}
                            />

                            <p className="mt-1 text-xs text-gray-400">
                                You can enter multiple services, one per line.
                            </p>
                        </div>

                        <Field
                            label="Price Range"
                            name="priceRange"
                            value={profile.priceRange}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="Example: ₹500 - ₹5,000"
                        />

                        <p className="text-xs text-gray-400">
                            Enter an approximate price range. You can update it anytime.
                        </p>
                    </div>
                </section>

                {/* 4. Social Media & Contact */}
                <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">
                    <SectionHeading
                        title="4. Social Media & Contact"
                        description="Add your business social media links and contact details."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label="Instagram Link"
                            name="instagram"
                            value={profile.instagram}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="https://instagram.com/..."
                        />

                        <Field
                            label="LinkedIn Link"
                            name="linkedin"
                            value={profile.linkedin}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="https://linkedin.com/..."
                        />

                        <Field
                            label="Facebook Link"
                            name="facebook"
                            value={profile.facebook}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="https://facebook.com/..."
                        />

                        <Field
                            label="WhatsApp Number"
                            name="whatsapp"
                            value={profile.whatsapp}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="Enter WhatsApp number"
                        />
                    </div>
                </section>

                {/* 5. Business Address */}
                <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">
                    <SectionHeading
                        title="5. Business Address"
                        description="Add your business location."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <Field
                                label="Full Address"
                                name="address"
                                value={profile.address}
                                onChange={handleChange}
                                editing={isEditing}
                                placeholder="Building, street, area..."
                            />
                        </div>

                        <Field
                            label="City"
                            name="city"
                            value={profile.city}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="Enter city"
                        />

                        <Field
                            label="State"
                            name="state"
                            value={profile.state}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="Enter state"
                        />

                        <Field
                            label="PIN Code"
                            name="pincode"
                            value={profile.pincode}
                            onChange={handleChange}
                            editing={isEditing}
                            placeholder="Enter PIN code"
                        />
                    </div>
                </section>

                {/* 6. Business Gallery */}
                <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">
                    <SectionHeading
                        title="6. Business Gallery"
                        description="Choose images of your logo, products or services."
                    />

                    <div className="rounded-xl border-2 border-dashed border-[#e8cbd8] bg-[#fffafc] p-8 text-center">
                        <div className="mb-3 flex justify-center text-[#a34f75]">
                            <svg
                                width="32"
                                height="32"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                                <path d="m21 15-5-5L5 21" />
                            </svg>
                        </div>

                        <p className="font-semibold text-[#512d40]">
                            Business Photos
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                            Select JPG, PNG or WEBP images. Each image can be up to 5 MB.
                            You can save up to 8 gallery images.
                        </p>

                        {isEditing &&
                            galleryImageIds.length + selectedGalleryFiles.length <
                            MAX_GALLERY_IMAGES && (
                                <label className="mt-4 inline-block cursor-pointer rounded-xl bg-[#8b4565] px-5 py-3 text-sm font-semibold text-white hover:bg-[#713650]">
                                    Choose Images

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        multiple
                                        onChange={handleGallery}
                                        disabled={isSaving}
                                        className="hidden"
                                    />
                                </label>
                            )}

                        {(galleryImageIds.length > 0 ||
                            selectedGalleryFiles.length > 0) && (
                                <div className="mt-6 grid grid-cols-2 gap-4 text-left sm:grid-cols-3 md:grid-cols-4">
                                    {galleryImageIds.map((imageId, index) => (
                                        <div
                                            key={`saved-${imageId}`}
                                            className="overflow-hidden rounded-xl border border-[#ead6e0] bg-white"
                                        >
                                            <img
                                                src={getProfileImageUrl(imageId)}
                                                alt={`Business gallery ${index + 1}`}
                                                loading="lazy"
                                                className="h-28 w-full object-cover"
                                            />

                                            <p className="truncate px-2 py-2 text-xs text-gray-500">
                                                Saved image {index + 1}
                                            </p>
                                        </div>
                                    ))}

                                    {selectedGalleryFiles.map((file, index) => (
                                        <div
                                            key={`selected-${file.name}-${index}`}
                                            className="overflow-hidden rounded-xl border border-[#ead6e0] bg-white"
                                        >
                                            <img
                                                src={galleryPreviews[index]}
                                                alt={file.name}
                                                className="h-28 w-full object-cover"
                                            />

                                            <p className="truncate px-2 py-2 text-xs text-gray-500">
                                                {file.name}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                    </div>
                </section>

                {/* 7. Privacy Settings */}
                <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">
                    <SectionHeading
                        title="7. Privacy Settings"
                        description="Choose which information you want to show in the public directory."
                    />

                    <div className="space-y-4">
                        {[
                            {
                                name: "showBusiness",
                                label: "Show business name publicly",
                            },
                            {
                                name: "showCity",
                                label: "Show city publicly",
                            },
                            {
                                name: "showEmail",
                                label: "Show email address publicly",
                            },
                            {
                                name: "showPhone",
                                label: "Show phone number publicly",
                            },
                        ].map((item) => (
                            <label
                                key={item.name}
                                className="flex items-center gap-3 text-sm text-gray-700"
                            >
                                <input
                                    type="checkbox"
                                    name={item.name}
                                    checked={privacy[item.name]}
                                    onChange={handlePrivacyChange}
                                    disabled={!isEditing}
                                    className="h-4 w-4 accent-[#8b4565] disabled:opacity-60"
                                />

                                {item.label}
                            </label>
                        ))}
                    </div>
                </section>

                {/* 8. Business Verification */}
                <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">
                    <SectionHeading
                        title="8. Business Verification"
                        description="Your business verification status."
                    />

                    <div className="flex flex-wrap items-center gap-3">
                        <span
                            className={`rounded-full px-4 py-2 text-sm font-semibold ${profile.businessVerificationStatus === "Verified"
                                    ? "bg-green-50 text-green-700"
                                    : profile.businessVerificationStatus === "Rejected"
                                        ? "bg-red-50 text-red-700"
                                        : "bg-amber-50 text-amber-700"
                                }`}
                        >
                            {profile.businessVerificationStatus}
                        </span>

                        <p className="text-sm text-gray-500">
                            {profile.businessVerificationStatus === "Verified"
                                ? "Your business has been verified by the admin."
                                : profile.businessVerificationStatus === "Rejected"
                                    ? "Your business verification was rejected. Please contact support."
                                    : "Your business is waiting for admin verification."
                            }
                        </p>
                    </div>
                </section>

                {/* Save and Cancel */}
                {isEditing && (
                    <div className="flex flex-wrap justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={isSaving}
                            className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSaving}
                            className="rounded-xl bg-[#8b4565] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#713650] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSaving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                )}
            </form>

            <p className="text-xs text-gray-400">
                Personal and business details, address information, privacy settings,
                profile photo and business gallery images are saved to your account.
                Image uploads are stored in your MongoDB database.
            </p>
        </div>
    );
}

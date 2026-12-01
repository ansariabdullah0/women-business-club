
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function PrivacyPolicyPage() {
    const router = useRouter();

    const [privacyRead, setPrivacyRead] = useState(false);
    const [privacyAccepted, setPrivacyAccepted] = useState(false);

    // Check whether the user has reached the bottom
    useEffect(() => {
        window.scrollTo(0, 0);

        const checkPageBottom = () => {
            const scrollPosition = Math.ceil(
                window.innerHeight + window.scrollY
            );

            const pageHeight = document.documentElement.scrollHeight;

            if (scrollPosition >= pageHeight - 10) {
                setPrivacyRead(true);
            }
        };

        checkPageBottom();

        window.addEventListener("scroll", checkPageBottom, {
            passive: true,
        });
        window.addEventListener("resize", checkPageBottom);

        return () => {
            window.removeEventListener("scroll", checkPageBottom);
            window.removeEventListener("resize", checkPageBottom);
        };
    }, []);

    // Return to registration after acceptance
    const handleContinue = () => {
        if (!privacyRead || !privacyAccepted) return;

        try {
            sessionStorage.setItem("wbcPrivacyRead", "true");
            sessionStorage.setItem("wbcReturnFromTerms", "true");
        } catch (error) {
            console.error("Unable to store Privacy Policy state:", error);
        }

        router.push("/register");
    };

    const sections = [
        {
            title: "1. Introduction",
            content: "Women Business Club respects your privacy and is committed to protecting your personal information. This Privacy Policy explains how we collect, use and protect information when you visit our website or use our services."
        },
        {
            title: "2. Information We Collect",
            content: "We may collect information such as your name, email address, mobile number, city, address, business name, business category, business description and other details that you voluntarily provide through our website."
        },
        {
            title: "3. Business Information",
            content: "Members may provide business photographs, website links, social media profiles, products and service details for their business profile. The visibility of this information will depend on the privacy settings and services selected by the member."
        },
        {
            title: "4. How We Use Your Information",
            content: "We may use collected information to manage membership accounts, provide club services, communicate about events, process enquiries, improve our website and provide relevant membership information."
        },
        {
            title: "5. Membership Information",
            content: "Information provided during registration may be used to manage membership plans, membership validity, renewals, member benefits and related administrative activities."
        },
        {
            title: "6. Business Directory and Public Profiles",
            content: "Certain business details may be displayed in the Women Business Club directory. Members should review their profile and privacy settings before making information publicly available."
        },
        {
            title: "7. Sharing of Information",
            content: "We do not intend to sell personal information to third parties. Information may be shared with service providers when necessary to operate our website and services, or when disclosure is required by applicable law."
        },
        {
            title: "8. Cookies and Website Data",
            content: "Our website may use cookies or similar technologies to improve website functionality, remember preferences and understand website usage. You can manage cookies through your browser settings."
        },
        {
            title: "9. Data Security",
            content: "We take reasonable measures to protect information from unauthorized access, misuse, alteration or disclosure. However, no method of online transmission or electronic storage can be guaranteed to be completely secure."
        },
        {
            title: "10. Data Retention",
            content: "Information may be retained for as long as necessary to provide services, manage memberships, maintain records and meet applicable legal or administrative requirements."
        },
        {
            title: "11. Your Privacy Rights",
            content: "You may request access to, correction of or deletion of your personal information, subject to applicable laws and legitimate record-keeping requirements. You may also contact the club regarding your privacy preferences."
        },
        {
            title: "12. Third-Party Services",
            content: "Our website may contain links or integrations with third-party websites and services. Their privacy practices are governed by their own policies. We encourage users to review those policies before sharing information."
        },
        {
            title: "13. Changes to This Policy",
            content: "Women Business Club may update this Privacy Policy when necessary. Any revised version will be published on this page with an updated date."
        },
        {
            title: "14. Contact Us",
            content: "If you have questions, concerns or requests regarding this Privacy Policy or your personal information, please contact Women Business Club through our Contact Us page."
        },
    ];

    return (
        <main className="min-h-screen bg-[#fff8fb] px-4 py-8 sm:py-12">
            <div className="mx-auto max-w-4xl space-y-6">

                {/* Page Header */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#542642] via-[#713451] to-[#a34f75] px-6 py-10 text-white shadow-xl sm:px-10 sm:py-12">
                    <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[35px] border-white/5" />
                    <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-white/5" />

                    <div className="relative z-10">
                        <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-pink-200">
                            Women Business Club
                        </p>

                        <h1 className="text-3xl font-bold sm:text-4xl md:text-5xl">
                            Privacy Policy
                        </h1>

                        <p className="mt-5 max-w-2xl leading-7 text-pink-100">
                            Your privacy matters to us. Learn how Women Business
                            Club collects, uses and protects your information.
                        </p>
                    </div>
                </section>

                {/* Policy Content */}
                <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                    <p className="mb-8 text-sm text-[#987d8b]">
                        Last Updated: November 2026
                    </p>

                    <div className="space-y-8">
                        {sections.map((section) => (
                            <section key={section.title}>
                                <h2 className="mb-3 text-lg font-bold text-[#542642] sm:text-xl">
                                    {section.title}
                                </h2>

                                <p className="leading-7 text-gray-600">
                                    {section.content}
                                </p>
                            </section>
                        ))}
                    </div>
                </section>

                {/* Agreement Section */}
                <section className="rounded-3xl border border-[#ead5df] bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="mb-4 text-xl font-bold text-[#542642]">
                        Privacy Policy Agreement
                    </h2>

                    {!privacyRead && (
                        <p className="mb-5 rounded-xl bg-[#fff4e5] p-4 text-sm leading-6 text-[#925b17]">
                            Please scroll to the bottom of this page to read
                            the complete Privacy Policy.
                        </p>
                    )}

                    {privacyRead && (
                        <p className="mb-5 rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-700">
                            You have reached the end of the Privacy Policy.
                            You can now accept it.
                        </p>
                    )}

                    <label
                        className={`flex items-start gap-3 text-sm leading-6 ${privacyRead
                                ? "cursor-pointer text-gray-700"
                                : "cursor-not-allowed text-gray-400"
                            }`}
                    >
                        <input
                            type="checkbox"
                            checked={privacyAccepted}
                            disabled={!privacyRead}
                            onChange={(event) =>
                                setPrivacyAccepted(event.target.checked)
                            }
                            className="mt-1 h-4 w-4 accent-[#a34f75] disabled:cursor-not-allowed disabled:opacity-40"
                        />

                        <span>
                            I have read and understood the Privacy Policy
                            of Women Business Club.
                        </span>
                    </label>

                    <button
                        type="button"
                        onClick={handleContinue}
                        disabled={!privacyRead || !privacyAccepted}
                        className="mt-7 w-full rounded-xl bg-[#a34f75] px-6 py-4 font-bold text-white shadow-lg shadow-[#a34f75]/20 transition hover:-translate-y-0.5 hover:bg-[#873d60] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-none disabled:hover:translate-y-0"
                    >
                        Accept & Return to Registration
                    </button>
                </section>
            </div>
        </main>
    );
}

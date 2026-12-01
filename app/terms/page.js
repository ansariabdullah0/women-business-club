
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Session storage keys shared with app/register/page.js
const TERMS_READ_KEY = "wbcTermsRead";
const RETURN_KEY = "wbcReturnFromTerms";

export default function TermsPage() {
    const [isAccepted, setIsAccepted] = useState(false);
    const [hasReachedBottom, setHasReachedBottom] = useState(false);

    const router = useRouter();

    // Check whether the user has reached the bottom
    useEffect(() => {
        window.scrollTo(0, 0);

        const checkPageBottom = () => {
            const scrollPosition = Math.ceil(
                window.innerHeight + window.scrollY
            );

            const pageHeight = document.documentElement.scrollHeight;

            if (scrollPosition >= pageHeight - 10) {
                setHasReachedBottom(true);
            }
        };

        window.addEventListener("scroll", checkPageBottom, {
            passive: true,
        });
        window.addEventListener("resize", checkPageBottom);

        checkPageBottom();

        return () => {
            window.removeEventListener("scroll", checkPageBottom);
            window.removeEventListener("resize", checkPageBottom);
        };
    }, []);

    // Save read status when the bottom is reached
    useEffect(() => {
        if (!hasReachedBottom) return;

        try {
            sessionStorage.setItem(TERMS_READ_KEY, "true");
        } catch (error) {
            console.error("Unable to store Terms read state:", error);
        }
    }, [hasReachedBottom]);

    // Return to registration
    const returnToRegistration = () => {
        if (!hasReachedBottom || !isAccepted) return;

        try {
            sessionStorage.setItem(TERMS_READ_KEY, "true");
            sessionStorage.setItem(RETURN_KEY, "true");
        } catch (error) {
            console.error("Unable to store Terms state:", error);
        }

        router.push("/register");
    };

    const termsSections = [
        {
            title: "1. Membership Registration",
            content: "Members must provide accurate and genuine information during registration. Each membership is personal and non-transferable. Members are responsible for keeping their account details updated and login credentials secure.",
        },
        {
            title: "2. Membership Duration and Renewal",
            content: "Membership plans are valid for 12 months from the activation date, unless stated otherwise. Membership becomes active after successful payment verification. Members may renew their plans before or after expiry.",
        },
        {
            title: "3. Membership Fees and Payments",
            content: "Membership fees depend on the selected plan. The applicable price and benefits will be displayed during registration or checkout. Membership activation takes place after successful payment verification.",
        },
        {
            title: "4. Cancellation and Refund Policy",
            items: [
                "Membership fees are generally non-refundable after activation, subject to applicable laws.",
                "Verified duplicate payments will be eligible for a refund.",
                "If payment is deducted but membership is not activated, the issue will be investigated.",
                "If an event is cancelled by the club, the event ticket price will be fully refunded.",
                "Event cancellation requests made 7 or more days before the event may be eligible for a refund under the applicable event policy.",
                "Event cancellation requests made less than 7 days before the event are generally non-refundable, subject to applicable laws.",
            ],
        },
        {
            title: "5. Events and Meetups",
            content: "Event participation depends on seat availability and successful booking. Members may receive discounted ticket prices according to their membership plan. Non-members may attend selected events by purchasing the applicable ticket.",
        },
        {
            title: "6. Business Listings and Verification",
            content: "Members are responsible for providing genuine business information and lawful product images. Fake, misleading or fraudulent listings are not allowed. Verified badges are provided only after administrative review.",
        },
        {
            title: "7. Community Conduct",
            content: "Members must treat everyone respectfully. Harassment, fraud, spam, misleading promotions and sharing another member's private information without permission are prohibited.",
        },
        {
            title: "8. Limitation of Liability",
            content: "Women Business Club provides networking, learning and promotional opportunities. It does not guarantee business growth, sales, income or commercial results. Members are responsible for their own products, services and business transactions.",
        },
        {
            title: "9. Account Suspension",
            content: "Accounts may be restricted or suspended if members violate these terms, provide false information or misuse the platform, subject to applicable law.",
        },
        {
            title: "10. Privacy",
            content: "Personal information collected through the website will be handled according to the Women Business Club Privacy Policy.",
        },
        {
            title: "11. Changes to These Terms",
            content: "Women Business Club may update these terms when necessary. Updated terms will be published on this page.",
        },
        {
            title: "12. Contact Information",
            content: "For questions about these terms, members may contact the Women Business Club team through the official contact details provided by the club.",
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
                            Terms & Conditions
                        </h1>

                        <p className="mt-5 max-w-2xl leading-7 text-pink-100">
                            Please read the following terms carefully before
                            joining Women Business Club and using our services.
                        </p>
                    </div>
                </section>

                {/* Terms Content */}
                <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                    <div className="space-y-8">
                        {termsSections.map((section) => (
                            <section key={section.title}>
                                <h2 className="mb-3 text-lg font-bold text-[#542642] sm:text-xl">
                                    {section.title}
                                </h2>

                                {section.content && (
                                    <p className="leading-7 text-gray-600">
                                        {section.content}
                                    </p>
                                )}

                                {section.items && (
                                    <ul className="list-disc space-y-2 pl-6 leading-7 text-gray-600">
                                        {section.items.map((item, index) => (
                                            <li key={index}>{item}</li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        ))}
                    </div>
                </section>

                {/* Agreement Section */}
                <section className="rounded-3xl border border-[#ead5df] bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="mb-4 text-xl font-bold text-[#542642]">
                        Confirm Your Agreement
                    </h2>

                    {!hasReachedBottom && (
                        <p className="mb-5 rounded-xl bg-[#fff4e5] p-4 text-sm leading-6 text-[#925b17]">
                            Please scroll to the bottom of the Terms & Conditions
                            to enable the confirmation checkbox.
                        </p>
                    )}

                    {hasReachedBottom && (
                        <p className="mb-5 rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-700">
                            You have reached the end of the Terms & Conditions.
                            You can now confirm your agreement.
                        </p>
                    )}

                    <label
                        className={`flex items-start gap-3 text-sm leading-6 ${
                            hasReachedBottom
                                ? "cursor-pointer text-gray-700"
                                : "cursor-not-allowed text-gray-400"
                        }`}
                    >
                        <input
                            id="termsAccepted"
                            type="checkbox"
                            checked={isAccepted}
                            disabled={!hasReachedBottom}
                            onChange={(event) =>
                                setIsAccepted(event.target.checked)
                            }
                            className="mt-1 h-4 w-4 accent-[#a34f75] disabled:cursor-not-allowed disabled:opacity-40"
                        />

                        <span>
                            I have read and understood all the Terms & Conditions.
                        </span>
                    </label>

                    <button
                        type="button"
                        disabled={!hasReachedBottom || !isAccepted}
                        onClick={returnToRegistration}
                        className="mt-7 w-full rounded-xl bg-[#a34f75] px-6 py-4 font-bold text-white shadow-lg shadow-[#a34f75]/20 transition hover:-translate-y-0.5 hover:bg-[#873d60] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-none disabled:hover:translate-y-0"
                    >
                        Return to Registration
                    </button>
                </section>
            </div>
        </main>
    );
}


"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

function getSafeWebsite(value) {
    if (!value) return "";

    const cleaned = String(value).trim();
    const url = /^https?:\/\//i.test(cleaned)
        ? cleaned
        : `https://${cleaned}`;

    try {
        const parsed = new URL(url);

        if (
            parsed.protocol !== "https:" &&
            parsed.protocol !== "http:"
        ) {
            return "";
        }

        return parsed.href;
    } catch {
        return "";
    }
}

function getInstagramUrl(value) {
    if (!value) return "";

    const cleaned = String(value)
        .trim()
        .replace(/^@/, "")
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
        .replace(/\/$/, "");

    if (!cleaned) return "";

    return `https://www.instagram.com/${cleaned}/`;
}

export default function PublicBusinessProfilePage() {
    const params = useParams();
    const profileId = params?.profileId;

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!profileId) return;

        let cancelled = false;

        async function loadProfile() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `/api/business-profile/${encodeURIComponent(profileId)}`,
                    {
                        method: "GET",
                        cache: "no-store",
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Business profile not found."
                    );
                }

                if (!cancelled) {
                    setProfile(data.profile);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message ||
                        "Unable to load this business profile."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            cancelled = true;
        };
    }, [profileId]);

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#fffaf7] px-4">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#eadce4] border-t-[#7c365d]" />

                    <p className="mt-4 text-sm text-gray-600">
                        Loading business profile...
                    </p>
                </div>
            </main>
        );
    }

    if (error || !profile) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#fffaf7] px-4">
                <div className="w-full max-w-md rounded-2xl border border-[#eadce4] bg-white p-8 text-center shadow-sm">
                    <h1 className="text-2xl font-bold text-[#542642]">
                        Profile Unavailable
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-gray-600">
                        {error || "This business profile could not be found."}
                    </p>

                    <a
                        href="/"
                        className="mt-6 inline-block rounded-lg bg-[#542642] px-6 py-3 text-sm font-semibold text-white hover:bg-[#713455]"
                    >
                        Back to Home
                    </a>
                </div>
            </main>
        );
    }

    const websiteUrl = getSafeWebsite(profile.website);
    const instagramUrl = getInstagramUrl(profile.instagram);

    const hasBusinessDetails =
        profile.businessName ||
        profile.businessCategory ||
        profile.businessDescription;

    return (
        <main className="min-h-screen bg-[#fffaf7] px-4 py-10 sm:py-14">
            <div className="mx-auto max-w-3xl">

                {/* BRAND HEADER */}
                <header className="mb-8 text-center">
                    <p className="text-xs font-bold uppercase tracking-[3px] text-[#a34f75]">
                        Women Business Club
                    </p>

                    <h1 className="mt-3 text-3xl font-bold text-[#542642] sm:text-4xl">
                        Business Profile
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Connect with entrepreneurs and discover businesses.
                    </p>
                </header>

                {/* PROFILE CARD */}
                <section className="overflow-hidden rounded-2xl border border-[#eadce4] bg-white shadow-sm">

                    <div className="bg-[#542642] px-6 py-8 text-center sm:px-10">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/40 bg-white/15 text-3xl font-bold text-white">
                            {profile.fullName
                                ? profile.fullName.charAt(0).toUpperCase()
                                : "W"}
                        </div>

                        <h2 className="mt-4 text-2xl font-bold text-white">
                            {profile.fullName || "Business Owner"}
                        </h2>

                        <p className="mt-2 text-sm text-white/80">
                            {profile.attendeeType === "Member"
                                ? "WBC Member"
                                : "Event Attendee"}
                        </p>

                        {profile.city && (
                            <p className="mt-2 text-sm text-white/80">
                                {profile.city}
                            </p>
                        )}
                    </div>

                    <div className="space-y-7 p-6 sm:p-10">

                        {/* BUSINESS DETAILS */}
                        {profile.privacy?.showBusiness !== false && hasBusinessDetails ? (
                            <section>
                                <h3 className="border-b border-[#eadce4] pb-3 text-lg font-bold text-[#542642]">
                                    About the Business
                                </h3>

                                {profile.businessName && (
                                    <div className="mt-5">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Business Name
                                        </p>

                                        <p className="mt-1 text-lg font-semibold text-gray-900">
                                            {profile.businessName}
                                        </p>
                                    </div>
                                )}

                                {profile.businessCategory && (
                                    <div className="mt-4">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Category
                                        </p>

                                        <p className="mt-1 text-sm text-gray-800">
                                            {profile.businessCategory}
                                        </p>
                                    </div>
                                )}

                                {profile.businessDescription && (
                                    <div className="mt-4">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Business Description
                                        </p>

                                        <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-700">
                                            {profile.businessDescription}
                                        </p>
                                    </div>
                                )}
                            </section>
                        ) : (
                            <section className="rounded-xl bg-gray-50 p-5">
                                <p className="text-sm text-gray-600">
                                    Business details are not publicly available.
                                </p>
                            </section>
                        )}

                        {/* WEBSITE AND INSTAGRAM */}
                        {profile.privacy?.showBusiness !== false &&
                            (websiteUrl || instagramUrl) && (
                                <section>
                                    <h3 className="border-b border-[#eadce4] pb-3 text-lg font-bold text-[#542642]">
                                        Connect with the Business
                                    </h3>

                                    <div className="mt-5 flex flex-wrap gap-3">
                                        {websiteUrl && (
                                            <a
                                                href={websiteUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="rounded-lg bg-[#542642] px-5 py-3 text-sm font-semibold text-white hover:bg-[#713455]"
                                            >
                                                Visit Website
                                            </a>
                                        )}

                                        {instagramUrl && (
                                            <a
                                                href={instagramUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="rounded-lg border border-[#7c365d] px-5 py-3 text-sm font-semibold text-[#542642] hover:bg-[#fff5f9]"
                                            >
                                                Instagram
                                            </a>
                                        )}
                                    </div>
                                </section>
                            )}

                        {/* CONTACT DETAILS */}
                        {(profile.phone || profile.email) && (
                            <section>
                                <h3 className="border-b border-[#eadce4] pb-3 text-lg font-bold text-[#542642]">
                                    Contact Information
                                </h3>

                                {profile.phone && (
                                    <div className="mt-4">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Phone
                                        </p>

                                        <a
                                            href={`tel:${profile.phone}`}
                                            className="mt-1 inline-block text-sm font-medium text-[#7c365d] hover:underline"
                                        >
                                            {profile.phone}
                                        </a>
                                    </div>
                                )}

                                {profile.email && (
                                    <div className="mt-4">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Email
                                        </p>

                                        <a
                                            href={`mailto:${profile.email}`}
                                            className="mt-1 inline-block break-all text-sm font-medium text-[#7c365d] hover:underline"
                                        >
                                            {profile.email}
                                        </a>
                                    </div>
                                )}
                            </section>
                        )}

                    </div>
                </section>

                {/* FOOTER */}
                <footer className="mt-8 text-center">
                    <p className="text-sm font-semibold text-[#542642]">
                        Women Business Club
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                        Connect. Collaborate. Grow.
                    </p>
                </footer>
            </div>
        </main>
    );
}

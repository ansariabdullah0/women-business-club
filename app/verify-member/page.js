
"use client";

import { useEffect, useState } from "react";

// Format date in Indian format
function formatDate(value) {
    if (!value) return "Not Available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not Available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    });
}

// Format date and time in Indian timezone
function formatDateTime(value) {
    if (!value) return "Not Available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not Available";
    }

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
    });
}

export default function VerifyMemberPage() {
    const [verification, setVerification] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function verifyMember() {
            const params = new URLSearchParams(
                window.location.search
            );

            const code = params.get("code");
            const token = params.get("token");
            const version = params.get("v");

            if (!code || !token || !version) {
                setError("Invalid or incomplete verification link.");
                setIsLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `/api/verify-member?${params.toString()}`,
                    {
                        method: "GET",
                        cache: "no-store",
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Unable to verify membership."
                    );
                }

                if (!cancelled) {
                    setVerification(data);
                }

            } catch (error) {
                if (!cancelled) {
                    setError(
                        error.message || "Verification failed."
                    );
                }

            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        verifyMember();

        return () => {
            cancelled = true;
        };
    }, []);

    const isValid =
        verification?.verification?.valid === true;

    return (
        <main className="min-h-screen bg-[#fff8fb] px-4 py-12">
            <div className="mx-auto max-w-xl">

                {/* Header */}
                <div className="mb-8 text-center">
                    <p className="text-sm font-bold tracking-[0.2em] text-[#a34f75]">
                        WOMEN BUSINESS CLUB
                    </p>

                    <h1 className="mt-3 text-3xl font-bold text-[#512d40]">
                        Member Verification
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Official digital membership verification
                    </p>
                </div>

                {/* Loading */}
                {isLoading && (
                    <div className="rounded-2xl border border-[#f0dfe7] bg-white p-10 text-center shadow-sm">
                        <p className="font-medium text-[#512d40]">
                            Verifying membership...
                        </p>

                        <p className="mt-2 text-sm text-gray-500">
                            Please wait while we check the member details.
                        </p>
                    </div>
                )}

                {/* Error */}
                {!isLoading && error && (
                    <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
                        <h2 className="text-xl font-bold text-red-700">
                            Verification Failed
                        </h2>

                        <p className="mt-3 text-sm text-gray-600">
                            {error}
                        </p>
                    </div>
                )}

                {/* Verification Result */}
                {!isLoading && verification && (
                    <div className="overflow-hidden rounded-2xl border border-[#f0dfe7] bg-white shadow-sm">

                        {/* Verification Status */}
                        <div
                            className={`p-6 text-center ${isValid
                                    ? "bg-green-50"
                                    : "bg-red-50"
                                }`}
                        >
                            <p
                                className={`text-sm font-semibold ${isValid
                                        ? "text-green-700"
                                        : "text-red-700"
                                    }`}
                            >
                                {isValid
                                    ? "MEMBERSHIP VERIFIED"
                                    : "MEMBERSHIP NOT VALID"}
                            </p>

                            <h2
                                className={`mt-2 text-2xl font-bold ${isValid
                                        ? "text-green-800"
                                        : "text-red-800"
                                    }`}
                            >
                                {verification.verification.status}
                            </h2>

                            <p className="mt-2 text-sm text-gray-600">
                                {isValid
                                    ? "This member currently has a valid membership."
                                    : "This member does not currently have a valid active membership."}
                            </p>
                        </div>

                        {/* Member Details */}
                        <div className="space-y-5 p-6 sm:p-8">

                            {/* Member Name */}
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    Member Name
                                </p>

                                <p className="mt-1 text-lg font-bold text-[#512d40]">
                                    {verification.member.name || "Not Available"}
                                </p>
                            </div>

                            {/* Member ID */}
                            <div className="border-t border-gray-100 pt-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    Member ID
                                </p>

                                <p className="mt-1 font-bold tracking-wide text-[#8b4565]">
                                    {verification.member.memberCode}
                                </p>
                            </div>

                            {/* Business Name */}
                            <div className="border-t border-gray-100 pt-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    Business Name
                                </p>

                                <p className="mt-1 font-semibold text-gray-800">
                                    {verification.member.businessName || "Not Available"}
                                </p>
                            </div>

                            {/* Membership Plan */}
                            <div className="border-t border-gray-100 pt-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    Membership Plan
                                </p>

                                <p className="mt-1 font-semibold text-gray-800">
                                    {verification.member.plan || "Not Available"}
                                </p>
                            </div>

                            {/* Membership Expiry */}
                            <div className="border-t border-gray-100 pt-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    Membership Expiry
                                </p>

                                <p className="mt-1 font-semibold text-gray-800">
                                    {formatDate(
                                        verification.member.expiryDate
                                    )}
                                </p>
                            </div>

                            {/* Verification Date and Time */}
                            <div className="border-t border-gray-100 pt-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    Verification Checked At
                                </p>

                                <p className="mt-1 text-sm font-semibold text-gray-600">
                                    {formatDateTime(
                                        verification.verification.checkedAt
                                    )}
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                    Indian Standard Time (IST)
                                </p>
                            </div>

                        </div>
                    </div>
                )}

                {/* Footer */}
                <p className="mt-6 text-center text-xs leading-5 text-gray-400">
                    Women Business Club membership verification.
                    Only basic member details are displayed on this page.
                </p>

            </div>
        </main>
    );
}

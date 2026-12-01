
"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { toPng } from "html-to-image";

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
    });
}

export default function DigitalIdCardPage() {
    const cardRef = useRef(null);

    const [member, setMember] = useState(null);
    const [qrUrl, setQrUrl] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isDownloading, setIsDownloading] = useState(false);
    const [error, setError] = useState("");
    const [downloadError, setDownloadError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadIdCard() {
            try {
                const response = await fetch("/api/member/id-card", {
                    cache: "no-store",
                });

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Unable to load your ID Card."
                    );
                }

                if (!cancelled) {
                    setMember(data.member);

                    setQrUrl(
                        new URL(
                            data.verificationPath,
                            window.location.origin
                        ).toString()
                    );
                }

            } catch (error) {
                if (!cancelled) {
                    setError(
                        error.message || "Unable to load Digital ID Card."
                    );
                }

            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadIdCard();

        return () => {
            cancelled = true;
        };
    }, []);

    async function handleDownload() {
        if (!cardRef.current || isDownloading) return;

        try {
            setIsDownloading(true);
            setDownloadError("");

            const dataUrl = await toPng(cardRef.current, {
                cacheBust: true,
                pixelRatio: 2,
                backgroundColor: "#ffffff",
            });

            const link = document.createElement("a");

            link.href = dataUrl;
            link.download = `WBC-ID-${member.memberCode}.png`;

            document.body.appendChild(link);
            link.click();
            link.remove();

        } catch (error) {
            console.error("ID Card Download Error:", error);

            setDownloadError(
                "Unable to download ID Card. Please try again."
            );
        } finally {
            setIsDownloading(false);
        }
    }

    function handlePrint() {
        window.print();
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[350px] items-center justify-center">
                <p className="text-sm font-medium text-gray-500">
                    Loading your Digital ID Card...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-3xl">
                <div className="mb-6">
                    <p className="text-sm font-semibold text-[#a34f75]">
                        MEMBER AREA
                    </p>

                    <h1 className="mt-1 text-3xl font-bold text-[#512d40]">
                        Digital ID Card
                    </h1>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
                    <h2 className="font-bold text-amber-800">
                        ID Card Not Available
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-amber-700">
                        {error}
                    </p>

                    <p className="mt-3 text-xs text-amber-700">
                        Your ID Card will be available when your account,
                        membership and payment are verified and your
                        membership is active.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl space-y-8">

            {/* Page Header */}
            <div className="no-print">
                <p className="text-sm font-semibold text-[#a34f75]">
                    MEMBER AREA
                </p>

                <h1 className="mt-1 text-3xl font-bold text-[#512d40]">
                    Digital Member ID Card
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Your official Women Business Club digital identity card.
                </p>
            </div>

            {/* ID Card */}
            <div
                ref={cardRef}
                id="wbc-id-card"
                className="overflow-hidden rounded-3xl border border-[#e9cbd9] bg-white shadow-lg"
            >

                {/* Card Header */}
                <div className="relative overflow-hidden bg-[#542642] px-6 py-8 text-white sm:px-10">
                    <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full border-[24px] border-white/5" />

                    <div className="relative">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 text-lg font-bold">
                                WBC
                            </div>

                            <div>
                                <p className="text-lg font-bold">
                                    Women Business Club
                                </p>

                                <p className="text-xs tracking-wider text-white/70">
                                    EMPOWER • CONNECT • GROW
                                </p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <p className="text-xs font-semibold tracking-[0.25em] text-white/70">
                                OFFICIAL DIGITAL IDENTITY
                            </p>

                            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                                MEMBER ID CARD
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Card Details */}
                <div className="grid gap-8 p-6 sm:grid-cols-[1fr_200px] sm:p-10">

                    <div className="space-y-6">

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                Member Name
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-[#512d40]">
                                {member.name || "Member"}
                            </h3>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                Unique Member ID
                            </p>

                            <p className="mt-2 text-lg font-bold tracking-wider text-[#8b4565]">
                                {member.memberCode}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                Business Name
                            </p>

                            <p className="mt-2 font-semibold text-gray-800">
                                {member.businessName || "Not Available"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                Membership Plan
                            </p>

                            <p className="mt-2 font-semibold text-gray-800">
                                {member.plan || "Not Available"}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Issue Date
                                </p>

                                <p className="mt-2 text-sm font-semibold text-gray-800">
                                    {formatDate(member.startDate)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Valid Until
                                </p>

                                <p className="mt-2 text-sm font-semibold text-gray-800">
                                    {formatDate(member.expiryDate)}
                                </p>
                            </div>
                        </div>

                    </div>

                    {/* QR Code */}
                    <div className="flex flex-col items-center justify-center rounded-2xl bg-[#fff8fb] p-4">
                        {qrUrl && (
                            <QRCodeSVG
                                value={qrUrl}
                                size={160}
                                level="H"
                                includeMargin={true}
                            />
                        )}

                        <p className="mt-4 text-center text-sm font-bold text-[#512d40]">
                            Scan to Verify
                        </p>

                        <p className="mt-1 text-center text-xs leading-5 text-gray-500">
                            Verify current membership status online.
                        </p>
                    </div>

                </div>

                {/* Card Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0dfe7] bg-[#fff8fb] px-6 py-5 sm:px-10">
                    <p className="text-xs font-semibold text-[#8b4565]">
                        WOMEN BUSINESS CLUB
                    </p>

                    <p className="text-xs text-gray-500">
                        Digital Membership Identity
                    </p>
                </div>

            </div>

            {/* Download and Print */}
            <div className="no-print flex flex-wrap gap-3">

                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="rounded-xl bg-[#8b4565] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#713650] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isDownloading
                        ? "Preparing Download..."
                        : "Download ID Card (PNG)"}
                </button>

                <button
                    type="button"
                    onClick={handlePrint}
                    className="rounded-xl border border-[#8b4565] px-6 py-3 text-sm font-semibold text-[#8b4565] transition hover:bg-[#f8edf2]"
                >
                    Print / Save as PDF
                </button>

            </div>

            {downloadError && (
                <p className="no-print text-sm text-red-600">
                    {downloadError}
                </p>
            )}

            <p className="no-print text-xs leading-5 text-gray-400">
                Your QR Code is linked to the official membership
                verification system. Membership validity is checked
                whenever the QR Code is scanned.
            </p>

            <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden !important;
                    }

                    #wbc-id-card,
                    #wbc-id-card * {
                        visibility: visible !important;
                    }

                    #wbc-id-card {
                        position: absolute !important;
                        top: 0 !important;
                        left: 0 !important;
                        width: 100% !important;
                        box-shadow: none !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>

        </div>
    );
}

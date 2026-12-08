
"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

function safeWebsiteUrl(value) {
    if (!value) return "";

    const cleaned = String(value).trim();

    if (!cleaned) return "";

    const url = /^https?:\/\//i.test(cleaned)
        ? cleaned
        : `https://${cleaned}`;

    try {
        const parsed = new URL(url);

        if (!["http:", "https:"].includes(parsed.protocol)) {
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

export default function MarketingToolkit({ ticket }) {
    const [checkedItems, setCheckedItems] = useState([]);
    const [origin, setOrigin] = useState("");

    // Browser origin is read only after the component mounts.
    useEffect(() => {
        setOrigin(window.location.origin);
    }, []);

    if (!ticket) return null;

    const fullName = ticket.fullName || "Business Owner";
    const firstName = fullName.trim().split(/\s+/)[0];

    const businessName = ticket.businessName || "Business Name";
    const businessCategory =
        ticket.businessCategory || "Business Category";

    const businessDescription =
        ticket.businessDescription || "Business description not provided.";

    const websiteUrl = safeWebsiteUrl(ticket.website);
    const instagramUrl = getInstagramUrl(ticket.instagram);

    const websiteDisplay = ticket.website || "Not provided";
    const instagramDisplay = ticket.instagram || "Not provided";

    const profilePath =
        ticket.businessProfilePath ||
        (ticket.businessProfileId
            ? `/business/profile/${ticket.businessProfileId}`
            : "");

    const profileUrl =
        origin && profilePath
            ? `${origin}${profilePath}`
            : "";

    const introduction =
        `Hello! I am ${firstName}. I represent ${businessName}, a business in the ${businessCategory} category. ${businessDescription} ` +
        (websiteUrl
            ? `You can learn more about us at ${websiteUrl}. `
            : "") +
        (instagramUrl
            ? `You can also connect with us on Instagram.`
            : "");

    const networkingTips = [
        "Introduce yourself confidently and explain what your business does in a few sentences.",
        "Listen carefully to other entrepreneurs and understand their products and services.",
        "Exchange contact details or scan business profile QR codes when you find a relevant connection.",
        "Explain clearly what kind of customers, partners or business opportunities you are looking for.",
        "Keep your introduction short, friendly and professional.",
        "Make meaningful connections instead of collecting contacts without a purpose.",
    ];

    const followUpItems = [
        "Send a thank-you message to the people you connected with.",
        "Connect with relevant attendees on LinkedIn or Instagram.",
        "Follow up with potential customers and business partners.",
        "Share your business profile and product information with interested contacts.",
        "Schedule meetings with promising business connections.",
        "Review the opportunities and leads generated at the event.",
    ];

    function toggleChecklistItem(index) {
        setCheckedItems((previous) =>
            previous.includes(index)
                ? previous.filter((item) => item !== index)
                : [...previous, index]
        );
    }

    function printToolkit() {
        const toolkitElement = document.getElementById(
            "wbc-marketing-toolkit"
        );

        if (!toolkitElement) {
            alert("Marketing Toolkit is not ready to print.");
            return;
        }

        const printWindow = window.open(
            "",
            "_blank",
            "width=900,height=750"
        );

        if (!printWindow) {
            alert("Please allow pop-ups to download your toolkit.");
            return;
        }

        printWindow.onload = () => {
            printWindow.focus();
            printWindow.print();
        };

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>WBC Marketing Toolkit</title>
                <style>
                    * {
                        box-sizing: border-box;
                    }

                    body {
                        font-family: Arial, sans-serif;
                        color: #333;
                        background: #fff;
                        padding: 25px;
                        line-height: 1.6;
                    }

                    .toolkit-document {
                        max-width: 800px;
                        margin: 0 auto;
                    }

                    .toolkit-header {
                        text-align: center;
                        border-bottom: 2px solid #7c365d;
                        padding-bottom: 20px;
                        margin-bottom: 25px;
                    }

                    .toolkit-header h1 {
                        color: #542642;
                        margin-bottom: 5px;
                    }

                    .toolkit-section {
                        margin: 25px 0;
                        page-break-inside: avoid;
                    }

                    .toolkit-section h2,
                    .toolkit-section h3 {
                        color: #542642;
                        border-bottom: 1px solid #eadce4;
                        padding-bottom: 8px;
                        font-size: 18px;
                    }

                    .toolkit-section p {
                        overflow-wrap: anywhere;
                    }

                    .toolkit-business-info {
                        border: 1px solid #eadce4;
                        border-radius: 10px;
                        padding: 18px;
                    }

                    .toolkit-label {
                        color: #777;
                        font-size: 11px;
                        text-transform: uppercase;
                        display: block;
                    }

                    .toolkit-value {
                        font-weight: bold;
                        display: block;
                        margin-bottom: 12px;
                        overflow-wrap: anywhere;
                    }

                    .toolkit-intro {
                        background: #fff7fa;
                        border-left: 4px solid #7c365d;
                        padding: 16px;
                        border-radius: 5px;
                    }

                    .toolkit-section li {
                        margin-bottom: 10px;
                    }

                    .toolkit-qr {
                        text-align: center;
                        margin-top: 20px;
                    }

                    .toolkit-qr svg {
                        width: 170px;
                        height: 170px;
                    }

                    .toolkit-qr p {
                        overflow-wrap: anywhere;
                    }

                    .toolkit-footer {
                        border-top: 1px solid #eadce4;
                        text-align: center;
                        margin-top: 30px;
                        padding-top: 15px;
                        color: #777;
                        font-size: 12px;
                    }

                    @media print {
                        body {
                            padding: 0;
                        }

                        .toolkit-section {
                            page-break-inside: avoid;
                        }
                    }
                </style>
            </head>
            <body>
                ${toolkitElement.innerHTML}
            </body>
            </html>
        `);

        printWindow.document.close();
    }

    return (
        <div className="space-y-6">

            {/* TOOLKIT HEADER */}
            <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-[3px] text-[#a34f75]">
                    Women Business Club
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#542642]">
                    Event Marketing Toolkit
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Your business introduction and networking guide
                </p>
            </div>

            {/* PRINTABLE TOOLKIT */}
            <div
                id="wbc-marketing-toolkit"
                className="toolkit-document space-y-6"
            >

                <div className="toolkit-header hidden">
                    <h1>Women Business Club</h1>
                    <p>Event Marketing Toolkit</p>
                </div>

                {/* ATTENDEE DETAILS */}
                <section className="toolkit-section rounded-xl border border-[#eadce4] bg-white p-5">
                    <h3 className="mb-4 text-lg font-bold text-[#542642]">
                        1. Attendee Information
                    </h3>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <span className="toolkit-label block text-xs font-semibold uppercase text-gray-500">
                                Attendee Name
                            </span>
                            <p className="toolkit-value mt-1 font-semibold text-gray-900">
                                {fullName}
                            </p>
                        </div>

                        <div>
                            <span className="toolkit-label block text-xs font-semibold uppercase text-gray-500">
                                Attendee Type
                            </span>
                            <p className="toolkit-value mt-1 font-semibold text-gray-900">
                                {ticket.attendeeType || "Member"}
                            </p>
                        </div>

                        <div>
                            <span className="toolkit-label block text-xs font-semibold uppercase text-gray-500">
                                Event
                            </span>
                            <p className="toolkit-value mt-1 font-semibold text-gray-900">
                                {ticket.eventTitle || "WBC Event"}
                            </p>
                        </div>

                        <div>
                            <span className="toolkit-label block text-xs font-semibold uppercase text-gray-500">
                                Registration Number
                            </span>
                            <p className="toolkit-value mt-1 font-semibold text-gray-900">
                                {ticket.registrationNumberLabel ||
                                    ticket.registrationNumber ||
                                    "N/A"}
                            </p>
                        </div>
                    </div>
                </section>

                {/* BUSINESS DETAILS */}
                <section className="toolkit-section rounded-xl border border-[#eadce4] bg-white p-5">
                    <h3 className="mb-4 text-lg font-bold text-[#542642]">
                        2. About Your Business
                    </h3>

                    <div className="toolkit-business-info space-y-4">
                        <div>
                            <span className="toolkit-label block text-xs font-semibold uppercase text-gray-500">
                                Business Name
                            </span>
                            <p className="toolkit-value mt-1 font-semibold text-gray-900">
                                {businessName}
                            </p>
                        </div>

                        <div>
                            <span className="toolkit-label block text-xs font-semibold uppercase text-gray-500">
                                Business Category
                            </span>
                            <p className="toolkit-value mt-1 font-semibold text-gray-900">
                                {businessCategory}
                            </p>
                        </div>

                        <div>
                            <span className="toolkit-label block text-xs font-semibold uppercase text-gray-500">
                                About the Business
                            </span>
                            <p className="toolkit-value mt-1 whitespace-pre-wrap text-sm text-gray-800">
                                {businessDescription}
                            </p>
                        </div>

                        <div>
                            <span className="toolkit-label block text-xs font-semibold uppercase text-gray-500">
                                Website
                            </span>

                            {websiteUrl ? (
                                <a
                                    href={websiteUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="break-all font-semibold text-[#7c365d] underline"
                                >
                                    {websiteDisplay}
                                </a>
                            ) : (
                                <p className="text-sm text-gray-700">
                                    {websiteDisplay}
                                </p>
                            )}
                        </div>

                        <div>
                            <span className="toolkit-label block text-xs font-semibold uppercase text-gray-500">
                                Instagram
                            </span>

                            {instagramUrl ? (
                                <a
                                    href={instagramUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="break-all font-semibold text-[#7c365d] underline"
                                >
                                    {instagramDisplay}
                                </a>
                            ) : (
                                <p className="text-sm text-gray-700">
                                    {instagramDisplay}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* BUSINESS INTRODUCTION */}
                <section className="toolkit-section rounded-xl border border-[#eadce4] bg-white p-5">
                    <h3 className="mb-3 text-lg font-bold text-[#542642]">
                        3. Your Ready-to-Use Business Introduction
                    </h3>

                    <div className="toolkit-intro rounded-lg border-l-4 border-[#7c365d] bg-[#fff7fa] p-4">
                        <p className="text-sm leading-7 text-gray-800">
                            {introduction}
                        </p>
                    </div>

                    <p className="mt-3 text-xs text-gray-500">
                        Tip: You can use this introduction when meeting
                        entrepreneurs, customers and potential business
                        partners.
                    </p>
                </section>

                {/* NETWORKING TIPS */}
                <section className="toolkit-section rounded-xl border border-[#eadce4] bg-white p-5">
                    <h3 className="mb-4 text-lg font-bold text-[#542642]">
                        4. Networking Tips
                    </h3>

                    <ol className="list-decimal space-y-3 pl-5 text-sm leading-6 text-gray-700">
                        {networkingTips.map((tip, index) => (
                            <li key={index}>{tip}</li>
                        ))}
                    </ol>
                </section>

                {/* FOLLOW-UP CHECKLIST */}
                <section className="toolkit-section rounded-xl border border-[#eadce4] bg-white p-5">
                    <h3 className="mb-2 text-lg font-bold text-[#542642]">
                        5. After-Event Follow-up Checklist
                    </h3>

                    <p className="mb-4 text-xs text-gray-500">
                        Complete these actions after the event to build
                        meaningful business relationships.
                    </p>

                    <div className="space-y-3">
                        {followUpItems.map((item, index) => (
                            <label
                                key={index}
                                className="flex cursor-pointer items-start gap-3 text-sm text-gray-700"
                            >
                                <input
                                    type="checkbox"
                                    checked={checkedItems.includes(index)}
                                    onChange={() =>
                                        toggleChecklistItem(index)
                                    }
                                    className="mt-1 h-4 w-4 accent-[#7c365d]"
                                />

                                <span
                                    className={
                                        checkedItems.includes(index)
                                            ? "text-gray-400 line-through"
                                            : ""
                                    }
                                >
                                    {item}
                                </span>
                            </label>
                        ))}
                    </div>

                    <p className="mt-4 text-xs text-gray-500">
                        Completed: {checkedItems.length} of {followUpItems.length}
                    </p>
                </section>

                {/* BUSINESS PROFILE QR */}
                <section className="toolkit-section rounded-xl border border-[#eadce4] bg-white p-5 text-center">
                    <h3 className="text-lg font-bold text-[#542642]">
                        6. Your Public Business Profile QR
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
                        Let other attendees scan this QR code to view
                        your public business profile.
                    </p>

                    {profileUrl ? (
                        <>
                            <div className="toolkit-qr mt-5 inline-flex rounded-xl border border-gray-200 bg-white p-4">
                                <QRCodeSVG
                                    value={profileUrl}
                                    size={170}
                                    level="H"
                                    includeMargin
                                />
                            </div>

                            <p className="mt-3 break-all text-xs text-gray-500">
                                {profileUrl}
                            </p>
                        </>
                    ) : (
                        <p className="mt-4 text-sm text-gray-500">
                            Business profile QR will appear when the profile
                            address is available.
                        </p>
                    )}

                    <p className="mt-4 text-xs text-gray-500">
                        This QR is different from your event entry
                        verification QR.
                    </p>
                </section>

                <div className="toolkit-footer hidden">
                    Women Business Club | Connect. Collaborate. Grow.
                </div>
            </div>

            {/* ACTIONS */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5">
                <button
                    type="button"
                    onClick={printToolkit}
                    className="rounded-lg bg-[#542642] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#713455]"
                >
                    Print / Save Toolkit as PDF
                </button>
            </div>
        </div>
    );
}

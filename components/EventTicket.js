
"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import MarketingToolkit from "./MarketingToolkit";

export default function EventTicket({ ticket, onClose }) {
    const [showToolkit, setShowToolkit] = useState(false);
    const [origin, setOrigin] = useState("");

    useEffect(() => {
        setOrigin(window.location.origin);
    }, []);

    if (!ticket) return null;

    const ticketId = ticket.ticketId || "";

    const verificationPath =
        ticket.ticketVerificationPath ||
        (ticketId ? `/events/verify/${ticketId}` : "");

    const verificationUrl =
        origin && verificationPath
            ? `${origin}${verificationPath}`
            : "";

    const eventTitle = ticket.eventTitle || "WBC Event";
    const fullName = ticket.fullName || "Attendee";
    const attendeeType = ticket.attendeeType || "Member";

    const registrationNumber =
        ticket.registrationNumberLabel ||
        ticket.registrationNumber ||
        "N/A";

    const ticketNumber = ticket.ticketNumber || "N/A";

    const eventDate = ticket.eventDate || "To be announced";
    const eventTime = ticket.eventTime || "To be announced";
    const eventVenue = ticket.eventVenue || "To be announced";

    const ticketPrice = Number(ticket.ticketPrice || 0);

    function printTicket() {
        const ticketElement = document.getElementById(
            "wbc-entry-ticket"
        );

        if (!ticketElement) {
            alert("Ticket is not ready to print.");
            return;
        }

        const printWindow = window.open(
            "",
            "_blank",
            "width=900,height=750"
        );

        if (!printWindow) {
            alert("Please allow pop-ups to download your ticket.");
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
                <title>WBC Event Entry Ticket</title>
                <style>
                    * {
                        box-sizing: border-box;
                    }

                    body {
                        font-family: Arial, sans-serif;
                        background: #ffffff;
                        color: #333333;
                        padding: 25px;
                    }

                    .ticket-card {
                        max-width: 750px;
                        margin: 20px auto;
                        border: 2px solid #7c365d;
                        border-radius: 14px;
                        padding: 28px;
                    }

                    .ticket-header {
                        text-align: center;
                        border-bottom: 1px solid #eadce4;
                        padding-bottom: 18px;
                        margin-bottom: 20px;
                    }

                    .ticket-header h1 {
                        color: #542642;
                        margin: 0 0 8px;
                    }

                    .ticket-header p {
                        color: #777;
                        margin: 0;
                    }

                    .ticket-grid {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 18px;
                    }

                    .ticket-item {
                        border-bottom: 1px solid #eeeeee;
                        padding: 10px 0;
                    }

                    .ticket-label {
                        display: block;
                        font-size: 11px;
                        color: #777;
                        text-transform: uppercase;
                        margin-bottom: 5px;
                    }

                    .ticket-value {
                        font-size: 14px;
                        font-weight: bold;
                        overflow-wrap: anywhere;
                    }

                    .ticket-qr {
                        text-align: center;
                        margin-top: 25px;
                    }

                    .ticket-qr svg {
                        width: 150px;
                        height: 150px;
                    }

                    .ticket-footer {
                        text-align: center;
                        margin-top: 20px;
                        color: #777;
                        font-size: 12px;
                    }

                    @media print {
                        body {
                            padding: 0;
                        }

                        .ticket-card {
                            border: 2px solid #7c365d;
                            page-break-inside: avoid;
                        }
                    }
                </style>
            </head>
            <body>
                ${ticketElement.innerHTML}
            </body>
            </html>
        `);

        printWindow.document.close();
    }

    return (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/60 px-3 py-6 sm:px-6">
            <div className="mx-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl">

                {/* HEADER */}
                <div className="flex items-center justify-between gap-4 border-b border-gray-200 px-5 py-4 sm:px-7">
                    <div>
                        <h2 className="text-xl font-bold text-[#542642]">
                            Your Event Registration
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Your registration has been confirmed.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
                        aria-label="Close ticket"
                    >
                        ×
                    </button>
                </div>

                {/* NAVIGATION */}
                <div className="flex flex-wrap gap-2 border-b border-gray-200 px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        onClick={() => setShowToolkit(false)}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold ${!showToolkit
                                ? "bg-[#542642] text-white"
                                : "bg-gray-100 text-gray-700"
                            }`}
                    >
                        Event Entry Ticket
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowToolkit(true)}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold ${showToolkit
                                ? "bg-[#542642] text-white"
                                : "bg-gray-100 text-gray-700"
                            }`}
                    >
                        Marketing Toolkit
                    </button>
                </div>

                {/* ENTRY TICKET */}
                {!showToolkit && (
                    <div className="p-5 sm:p-7">

                        <div
                            id="wbc-entry-ticket"
                            className="ticket-card rounded-xl border-2 border-[#7c365d] bg-white p-5 sm:p-7"
                        >
                            <div className="ticket-header border-b border-[#eadce4] pb-5 text-center">
                                <p className="text-xs font-bold uppercase tracking-[3px] text-[#a34f75]">
                                    Women Business Club
                                </p>

                                <h1 className="mt-3 text-2xl font-bold text-[#542642]">
                                    Event Entry Ticket
                                </h1>

                                <p className="mt-2 text-sm text-gray-500">
                                    Official attendee confirmation
                                </p>

                                <div className="mt-4 inline-block rounded-full bg-green-50 px-4 py-1.5 text-xs font-bold text-green-700">
                                    REGISTRATION CONFIRMED
                                </div>
                            </div>

                            <div className="mt-5">
                                <h2 className="text-xl font-bold text-[#542642]">
                                    {eventTitle}
                                </h2>

                                <div className="ticket-grid mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <div className="ticket-item">
                                        <span className="ticket-label text-xs text-gray-500">
                                            Attendee Name
                                        </span>
                                        <span className="ticket-value font-semibold text-gray-900">
                                            {fullName}
                                        </span>
                                    </div>

                                    <div className="ticket-item">
                                        <span className="ticket-label text-xs text-gray-500">
                                            Attendee Type
                                        </span>
                                        <span className="ticket-value font-semibold text-gray-900">
                                            {attendeeType}
                                        </span>
                                    </div>

                                    <div className="ticket-item">
                                        <span className="ticket-label text-xs text-gray-500">
                                            Registration Number
                                        </span>
                                        <span className="ticket-value font-semibold text-gray-900">
                                            {registrationNumber}
                                        </span>
                                    </div>

                                    <div className="ticket-item">
                                        <span className="ticket-label text-xs text-gray-500">
                                            Ticket Number
                                        </span>
                                        <span className="ticket-value font-semibold text-gray-900">
                                            {ticketNumber}
                                        </span>
                                    </div>

                                    <div className="ticket-item">
                                        <span className="ticket-label text-xs text-gray-500">
                                            Event Date
                                        </span>
                                        <span className="ticket-value font-semibold text-gray-900">
                                            {eventDate}
                                        </span>
                                    </div>

                                    <div className="ticket-item">
                                        <span className="ticket-label text-xs text-gray-500">
                                            Event Time
                                        </span>
                                        <span className="ticket-value font-semibold text-gray-900">
                                            {eventTime}
                                        </span>
                                    </div>

                                    <div className="ticket-item sm:col-span-2">
                                        <span className="ticket-label text-xs text-gray-500">
                                            Venue
                                        </span>
                                        <span className="ticket-value font-semibold text-gray-900">
                                            {eventVenue}
                                        </span>
                                    </div>

                                    <div className="ticket-item">
                                        <span className="ticket-label text-xs text-gray-500">
                                            Ticket Price
                                        </span>
                                        <span className="ticket-value font-semibold text-gray-900">
                                            {ticketPrice === 0
                                                ? "Free"
                                                : `INR ${ticketPrice.toLocaleString("en-IN")}`}
                                        </span>
                                    </div>

                                    <div className="ticket-item">
                                        <span className="ticket-label text-xs text-gray-500">
                                            Payment Status
                                        </span>
                                        <span className="ticket-value font-semibold text-gray-900">
                                            {ticket.paymentStatus || "Not Available"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* TICKET VERIFICATION QR */}
                            <div className="ticket-qr mt-7 border-t border-gray-200 pt-6 text-center">
                                <h3 className="font-bold text-[#542642]">
                                    Event Entry Verification
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    Show this QR code at the event entrance.
                                </p>

                                {verificationUrl ? (
                                    <div className="mt-4 inline-flex rounded-xl border border-gray-200 bg-white p-3">
                                        <QRCodeSVG
                                            value={verificationUrl}
                                            size={150}
                                            level="H"
                                            includeMargin
                                        />
                                    </div>
                                ) : (
                                    <p className="mt-3 text-sm text-gray-500">
                                        Ticket verification QR will appear shortly.
                                    </p>
                                )}

                                <p className="mt-3 break-all text-xs text-gray-500">
                                    {ticketId}
                                </p>
                            </div>

                            <div className="ticket-footer mt-6 border-t border-gray-200 pt-4 text-center text-xs text-gray-500">
                                Please keep this ticket safe and present it at the event entrance.
                                <br />
                                Women Business Club
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap justify-end gap-3">
                            <button
                                type="button"
                                onClick={printTicket}
                                className="rounded-lg bg-[#542642] px-5 py-3 text-sm font-semibold text-white hover:bg-[#713455]"
                            >
                                Print / Save Ticket as PDF
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowToolkit(true)}
                                className="rounded-lg border border-[#7c365d] px-5 py-3 text-sm font-semibold text-[#542642] hover:bg-[#fff5f9]"
                            >
                                View Marketing Toolkit
                            </button>
                        </div>
                    </div>
                )}

                {/* MARKETING TOOLKIT */}
                {showToolkit && (
                    <div className="p-5 sm:p-7">
                        <MarketingToolkit ticket={ticket} />
                    </div>
                )}
            </div>
        </div>
    );
}

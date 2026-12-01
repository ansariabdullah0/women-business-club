
"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function VerifyEventTicketPage() {
    const params = useParams();
    const ticketId = params.ticketId;

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        async function verifyTicket() {
            try {
                setLoading(true);

                const response = await fetch(
                    `/api/events/tickets/verify/${encodeURIComponent(ticketId)}`,
                    { cache: "no-store" }
                );

                const data = await response.json();

                if (!cancelled) {
                    setResult(data);
                }
            } catch (error) {
                console.error("Ticket verification error:", error);

                if (!cancelled) {
                    setResult({
                        valid: false,
                        message: "Unable to verify this ticket. Please try again.",
                    });
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        if (ticketId) {
            verifyTicket();
        }

        return () => {
            cancelled = true;
        };
    }, [ticketId]);

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#fffaf7] px-5 py-12">

            <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#f0e1e8] bg-white shadow-xl">

                <div className="bg-[#542642] px-7 py-8 text-white">

                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-200">
                        Women Business Club
                    </p>

                    <h1 className="mt-3 text-3xl font-bold">
                        Ticket Verification
                    </h1>

                    <p className="mt-2 text-sm text-pink-100">
                        Official event admission check
                    </p>

                </div>

                <div className="p-7 sm:p-9">

                    {loading ? (
                        <p className="text-sm font-medium text-[#542642]">
                            Verifying ticket...
                        </p>
                    ) : result?.valid ? (
                        <>
                            <div className="inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800">
                                VALID TICKET
                            </div>

                            <h2 className="mt-5 text-2xl font-bold text-[#542642]">
                                {result.ticket?.eventTitle}
                            </h2>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">

                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#a34f75]">
                                        Ticket Number
                                    </p>
                                    <p className="mt-1 break-all text-sm font-semibold text-[#542642]">
                                        {result.ticket?.ticketNumber}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#a34f75]">
                                        Registration No.
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#542642]">
                                        {result.ticket?.registrationNumber}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#a34f75]">
                                        Attendee Type
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#542642]">
                                        {result.ticket?.attendeeType === "Member"
                                            ? "WBC Member"
                                            : "Non-Member"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#a34f75]">
                                        Event Date
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#542642]">
                                        {result.ticket?.eventDate || "To be announced"}
                                    </p>
                                </div>

                                <div className="sm:col-span-2">
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#a34f75]">
                                        Venue
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#542642]">
                                        {result.ticket?.eventVenue}
                                    </p>
                                </div>

                            </div>

                            <p className="mt-6 rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-800">
                                {result.message}
                            </p>

                            {result.ticket?.paymentStatus ===
                                "Demo Payment (simulation only)" && (
                                    <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                                        Demo payment: this is not a real payment confirmation.
                                    </p>
                                )}

                            <p className="mt-3 text-xs text-[#8b7480]">
                                Check-in status: {result.ticket?.checkInStatus}
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="inline-flex rounded-full bg-red-100 px-4 py-2 text-sm font-bold text-red-800">
                                INVALID / INACTIVE TICKET
                            </div>

                            <p className="mt-5 text-sm leading-7 text-[#78636e]">
                                {result?.message ||
                                    "This ticket could not be verified."}
                            </p>
                        </>
                    )}

                    <Link
                        href="/events"
                        className="mt-7 inline-flex rounded-full bg-[#542642] px-6 py-3 text-sm font-semibold text-white hover:bg-[#713653]"
                    >
                        Back to Events
                    </Link>

                </div>
            </div>
        </main>
    );
}

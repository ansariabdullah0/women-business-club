
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

function formatDate(value) {
    if (!value) return "Date not available";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

function getStatusStyle(status) {
    if (status === "Waiting") {
        return "bg-yellow-100 text-yellow-800";
    }

    if (status === "Seat Available") {
        return "bg-blue-100 text-blue-800";
    }

    if (status === "Confirmed") {
        return "bg-green-100 text-green-800";
    }

    return "bg-gray-100 text-gray-700";
}

export default function MemberEventWaitingList() {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadWaitingList = async () => {
        try {
            setError("");

            const response = await fetch("/api/events/waitlist", {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load waiting list."
                );
            }

            setEntries(
                Array.isArray(data.waitingList)
                    ? data.waitingList
                    : []
            );

        } catch (err) {
            console.error("Waiting list load error:", err);

            setError(
                err.message || "Unable to load your waiting list."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadWaitingList();
    }, []);

    return (
        <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                    <p className="text-sm font-semibold text-[#a34f75]">
                        EVENT QUEUE
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-[#512d40]">
                        My Event Waiting List
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Check your waiting list position and registration status.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadWaitingList}
                    disabled={loading}
                    className="rounded-lg border border-[#8b4565] px-4 py-2 text-sm font-semibold text-[#8b4565] hover:bg-[#f8edf2] disabled:opacity-50"
                >
                    Refresh Status
                </button>

            </div>

            {error && (
                <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {loading ? (
                <p className="py-8 text-center text-sm text-gray-500">
                    Loading your waiting list...
                </p>
            ) : !error && entries.length === 0 ? (

                <div className="mt-6 rounded-xl bg-gray-50 px-5 py-10 text-center">
                    <h3 className="font-semibold text-gray-700">
                        No Waiting List Entries
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                        Events you join through the waiting list will appear here.
                    </p>

                    <Link
                        href="/events"
                        className="mt-5 inline-flex rounded-lg bg-[#8b4565] px-5 py-3 text-sm font-semibold text-white hover:bg-[#713650]"
                    >
                        Explore Events
                    </Link>
                </div>

            ) : !error && (

                <div className="mt-6 space-y-4">

                    {entries.map((entry) => (
                        <div
                            key={entry.id}
                            className="rounded-xl border border-gray-100 p-5"
                        >

                            <div className="flex flex-wrap items-start justify-between gap-3">

                                <div>
                                    <h3 className="font-bold text-[#512d40]">
                                        {entry.eventTitle}
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500">
                                        {formatDate(entry.eventDate)}
                                        {entry.eventTime
                                            ? ` · ${entry.eventTime}`
                                            : ""}
                                    </p>

                                    {entry.eventLocation && (
                                        <p className="mt-1 text-sm text-gray-500">
                                            {entry.eventLocation}
                                        </p>
                                    )}
                                </div>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(entry.status)}`}
                                >
                                    {entry.status}
                                </span>

                            </div>

                            {entry.status === "Waiting" && (
                                <div className="mt-4 rounded-xl bg-yellow-50 p-4">

                                    <p className="text-sm font-semibold text-yellow-800">
                                        You are in the waiting list.
                                    </p>

                                    <p className="mt-1 text-sm text-yellow-700">
                                        Queue Position:{" "}
                                        <strong>
                                            {entry.queuePosition ?? "Calculating..."}
                                        </strong>
                                    </p>

                                    <p className="mt-2 text-xs leading-5 text-yellow-700">
                                        Please check this page again for your latest status.
                                    </p>

                                </div>
                            )}

                            {entry.status === "Seat Available" && (
                                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">

                                    <p className="text-sm font-bold text-blue-800">
                                        A seat is available for you!
                                    </p>

                                    <p className="mt-1 text-sm leading-6 text-blue-700">
                                        Your turn has arrived. Visit the events page
                                        and complete your registration.
                                    </p>

                                    <Link
                                        href="/events"
                                        className="mt-4 inline-flex rounded-lg bg-[#542642] px-5 py-3 text-sm font-semibold text-white hover:bg-[#713653]"
                                    >
                                        View Event & Register
                                    </Link>

                                </div>
                            )}

                            {entry.status === "Confirmed" && (
                                <div className="mt-4 rounded-xl bg-green-50 p-4">

                                    <p className="text-sm font-bold text-green-800">
                                        Your event registration is confirmed!
                                    </p>

                                    <p className="mt-1 text-sm text-green-700">
                                        You can view your booking and ticket in My Bookings & Tickets below.
                                    </p>

                                </div>
                            )}

                            <p className="mt-4 text-xs text-gray-400">
                                Joined:{" "}
                                {entry.joinedAt
                                    ? new Date(entry.joinedAt).toLocaleString("en-IN")
                                    : "Not available"}
                            </p>

                        </div>
                    ))}

                </div>
            )}

        </section>
    );
}


"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import EventTicket from "@/components/EventTicket.js";

const initialForm = {
    fullName: "",
    email: "",
    phone: "",
    attendeeType: "Member",
};

export default function EventDetailsPage() {
    const params = useParams();
    const eventId = params.eventId;

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [form, setForm] = useState(initialForm);
    const [showForm, setShowForm] = useState(false);
    const [isWaitingList, setIsWaitingList] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");
    const [requiresLogin, setRequiresLogin] = useState(false);
    const [notice, setNotice] = useState("");

    // PDF Ticket State
    const [ticketData, setTicketData] = useState(null);

    // Load selected event from the existing events API
    const loadEvent = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
            }

            setLoadError("");

            const response = await fetch("/api/events", {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load event details."
                );
            }

            const events = Array.isArray(data.events)
                ? data.events
                : [];

            const selectedEvent = events.find(
                (item) =>
                    String(item._id || item.id) === String(eventId)
            );

            if (!selectedEvent) {
                setEvent(null);
                setLoadError(
                    "This event could not be found. It may have been removed or is no longer available."
                );
                return;
            }

            setEvent(selectedEvent);
        } catch (error) {
            console.error("Event details loading error:", error);

            setLoadError(
                error.message || "Unable to load event details."
            );
        } finally {
            if (showLoader) {
                setLoading(false);
            }
        }
    }, [eventId]);

    useEffect(() => {
        if (eventId) {
            loadEvent();
        }
    }, [eventId, loadEvent]);

    // Reopen the registration form after a member returns from login.
    // The login page sends the member back to this event URL with these
    // temporary query parameters. Remove them after restoring the form state.
    useEffect(() => {
        if (typeof window === "undefined") return;

        const currentUrl = new URL(window.location.href);

        if (currentUrl.searchParams.get("register") !== "1") {
            return;
        }

        const waitingList =
            currentUrl.searchParams.get("waitingList") === "1";

        setForm(initialForm);
        setFormError("");
        setRequiresLogin(false);
        setNotice("");
        setTicketData(null);
        setIsWaitingList(waitingList);
        setShowForm(true);

        currentUrl.searchParams.delete("register");
        currentUrl.searchParams.delete("waitingList");

        window.history.replaceState(
            window.history.state,
            "",
            `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`
        );
    }, [eventId]);

    function formatDate(date) {
        if (!date) return "Date to be announced";

        const parsedDate = new Date(date + "T00:00:00");

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    }

    function formatPrice(price) {
        if (price === undefined || price === null || price === "") {
            return "Not announced";
        }

        return `₹${Number(price).toLocaleString("en-IN")}`;
    }

    function getRegistrationCount() {
        return Number(
            event?.registrations ?? event?.registeredSeats ?? 0
        );
    }

    function getSeatsLeft() {
        const totalSeats = Number(event?.totalSeats) || 0;

        if (!totalSeats) return null;

        return Math.max(totalSeats - getRegistrationCount(), 0);
    }

    function isRegistrationClosed() {
        if (!event) return true;

        const now = new Date();

        const today = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0"),
        ].join("-");

        if (
            event.registrationDeadline &&
            today > event.registrationDeadline
        ) {
            return true;
        }

        if (event.date && today >= event.date) {
            return true;
        }

        return false;
    }

    function getTicketPrice() {
        if (!event) return null;

        const price =
            form.attendeeType === "Member"
                ? event.memberTicketPrice
                : event.nonMemberTicketPrice;

        if (price === undefined || price === null || price === "") {
            return null;
        }

        return Number(price);
    }

    function openRegistration(waitingList = false) {
        setForm(initialForm);
        setFormError("");
        setRequiresLogin(false);
        setNotice("");
        setTicketData(null);
        setIsWaitingList(waitingList);
        setShowForm(true);
    }

    function closeRegistration() {
        if (submitting) return;

        setShowForm(false);
        setForm(initialForm);
        setFormError("");
        setRequiresLogin(false);
        setIsWaitingList(false);
    }

    // Registration and waiting-list submission
    async function handleRegistration(e) {
        e.preventDefault();

        if (!event) return;

        setSubmitting(true);
        setFormError("");
        setRequiresLogin(false);

        try {
            const endpoint = isWaitingList
                ? "/api/events/waitlist"
                : "/api/events";

            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    eventId: event._id || event.id,
                    fullName: form.fullName.trim(),
                    email: form.email.trim(),
                    phone: form.phone.trim(),
                    attendeeType: isWaitingList
                        ? "Member"
                        : form.attendeeType,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setFormError(
                    data.message ||
                    (isWaitingList
                        ? "Unable to join the waiting list."
                        : "Registration could not be submitted.")
                );

                setRequiresLogin(response.status === 401);
                return;
            }

            // Waiting list does not issue a ticket
            if (isWaitingList) {
                setNotice(
                    `${data.message ||
                    "You have successfully joined the waiting list."
                    } Your queue position is ${data.waitingList?.queuePosition ||
                    "being processed"
                    }.`
                );
            }

            // Successful registration: open PDF ticket
            else if (
                data.registration?.ticketIssued === true &&
                data.registration?.ticketId
            ) {
                setTicketData(data.registration);
                setNotice("");
            }

            // Registration successful but ticket data missing
            else {
                setNotice(
                    data.message ||
                    "Registration submitted, but ticket details are not available yet."
                );
            }

            setShowForm(false);
            setForm(initialForm);
            setIsWaitingList(false);

            await loadEvent(false);

        } catch (error) {
            console.error("Event registration error:", error);

            setFormError(
                "Something went wrong. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    // Loading state
    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#fffaf7] px-6">
                <p className="text-sm font-semibold text-[#542642]">
                    Loading event details...
                </p>
            </main>
        );
    }

    // Error or event not found
    if (loadError || !event) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#fffaf7] px-6">
                <div className="w-full max-w-lg rounded-3xl border border-[#f0e1e8] bg-white p-8 text-center shadow-sm">

                    <h1 className="text-2xl font-bold text-[#542642]">
                        Event Not Found
                    </h1>

                    <p className="mt-4 text-sm leading-7 text-[#78636e]">
                        {loadError || "This event is currently unavailable."}
                    </p>

                    <button
                        type="button"
                        onClick={() => loadEvent()}
                        className="mt-6 rounded-full bg-[#542642] px-7 py-3 text-sm font-semibold text-white hover:bg-[#713653]"
                    >
                        Try Again
                    </button>

                    <Link
                        href="/events"
                        className="mt-4 block text-sm font-semibold text-[#8b4565] hover:underline"
                    >
                        ← Back to Events
                    </Link>

                </div>
            </main>
        );
    }

    const totalSeats = Number(event.totalSeats) || 0;
    const registrations = getRegistrationCount();
    const seatsLeft = getSeatsLeft();

    const isFull = totalSeats > 0 && seatsLeft === 0;
    const isClosed = isRegistrationClosed();

    const eventImage =
        event.image ||
        event.imageUrl ||
        event.bannerImage;

    return (
        <>
            <main className="min-h-screen bg-[#fffaf7] text-[#292326]">

                {/* EVENT HERO */}
                <section className="relative overflow-hidden bg-[#542642]">

                    {eventImage && (
                        <img
                            src={eventImage}
                            alt={event.title}
                            className="absolute inset-0 h-full w-full object-cover opacity-30"
                        />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-r from-[#321726]/95 via-[#542642]/90 to-[#8b4565]/80" />

                    <div className="relative mx-auto max-w-7xl px-6 py-16 sm:py-24">

                        <Link
                            href="/events"
                            className="inline-flex items-center text-sm font-medium text-pink-100 transition hover:text-white"
                        >
                            ← Back to All Events
                        </Link>

                        <div className="mt-10 max-w-4xl">

                            <span className="inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-pink-100">
                                {event.type || "Community Event"}
                            </span>

                            <h1 className="mt-6 text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                                {event.title}
                            </h1>

                            <p className="mt-6 max-w-2xl text-base leading-8 text-pink-100 sm:text-lg">
                                Join Women Business Club for an experience
                                focused on connection, learning and growth.
                            </p>

                            <span className="mt-8 inline-block rounded-full bg-green-100 px-4 py-2 text-xs font-semibold text-green-800">
                                Approved Event
                            </span>

                        </div>
                    </div>
                </section>

                {/* EVENT DETAILS */}
                <section className="px-6 py-14 sm:py-20">
                    <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-3">

                        {/* LEFT CONTENT */}
                        <div className="space-y-8 lg:col-span-2">

                            {/* BASIC INFORMATION */}
                            <div className="rounded-3xl border border-[#f0e1e8] bg-white p-6 shadow-sm sm:p-8">

                                <h2 className="text-2xl font-bold text-[#542642]">
                                    Event Information
                                </h2>

                                <div className="mt-8 grid gap-7 sm:grid-cols-2">

                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
                                            Date
                                        </p>

                                        <p className="mt-2 text-base font-semibold text-[#542642]">
                                            {formatDate(event.date)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
                                            Time
                                        </p>

                                        <p className="mt-2 text-base font-semibold text-[#542642]">
                                            {event.time || "To be announced"}
                                        </p>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
                                            Venue / Location
                                        </p>

                                        <p className="mt-2 text-base font-semibold text-[#542642]">
                                            {event.venue ||
                                                event.location ||
                                                "To be announced"}
                                        </p>
                                    </div>

                                    {event.registrationDeadline && (
                                        <div className="sm:col-span-2">
                                            <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
                                                Registration Deadline
                                            </p>

                                            <p className="mt-2 text-base font-semibold text-[#542642]">
                                                {formatDate(event.registrationDeadline)}
                                            </p>
                                        </div>
                                    )}

                                </div>
                            </div>

                            {/* ABOUT EVENT */}
                            <div className="rounded-3xl border border-[#f0e1e8] bg-white p-6 shadow-sm sm:p-8">

                                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a34f75]">
                                    About The Event
                                </p>

                                <h2 className="mt-3 text-2xl font-bold text-[#542642]">
                                    About This Experience
                                </h2>

                                <p className="mt-5 whitespace-pre-line text-sm leading-8 text-[#78636e]">
                                    {event.description ||
                                        "More information about this event will be announced soon."}
                                </p>

                            </div>

                            {/* SEAT INFORMATION */}
                            <div className="rounded-3xl border border-[#f0e1e8] bg-white p-6 shadow-sm sm:p-8">

                                <h2 className="text-2xl font-bold text-[#542642]">
                                    Seat Availability
                                </h2>

                                <div className="mt-6 grid gap-4 sm:grid-cols-2">

                                    <div className="rounded-2xl bg-[#faf5f8] p-5">
                                        <p className="text-sm text-[#8b7480]">
                                            Total Seats
                                        </p>

                                        <p className="mt-2 text-3xl font-bold text-[#542642]">
                                            {totalSeats || "—"}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl bg-[#faf5f8] p-5">
                                        <p className="text-sm text-[#8b7480]">
                                            Seats Remaining
                                        </p>

                                        <p className="mt-2 text-3xl font-bold text-[#542642]">
                                            {seatsLeft !== null
                                                ? seatsLeft
                                                : "Not specified"}
                                        </p>
                                    </div>

                                </div>

                                <p className="mt-5 text-sm text-[#78636e]">
                                    {registrations} registration requests received.
                                </p>

                            </div>

                        </div>

                        {/* RIGHT SIDEBAR */}
                        <aside className="lg:col-span-1">

                            <div className="space-y-6 lg:sticky lg:top-24">

                                {/* TICKET PRICES */}
                                <div className="rounded-3xl border border-[#f0e1e8] bg-white p-6 shadow-sm">

                                    <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
                                        Event Tickets
                                    </p>

                                    <h2 className="mt-3 text-2xl font-bold text-[#542642]">
                                        Registration Fees
                                    </h2>

                                    <div className="mt-6 space-y-4">

                                        <div className="rounded-2xl bg-[#faf5f8] p-5">
                                            <p className="text-sm text-[#8b7480]">
                                                WBC Member
                                            </p>

                                            <p className="mt-2 text-3xl font-bold text-[#542642]">
                                                {formatPrice(event.memberTicketPrice)}
                                            </p>
                                        </div>

                                        <div className="rounded-2xl bg-[#faf5f8] p-5">
                                            <p className="text-sm text-[#8b7480]">
                                                Non-Member
                                            </p>

                                            <p className="mt-2 text-3xl font-bold text-[#542642]">
                                                {formatPrice(event.nonMemberTicketPrice)}
                                            </p>
                                        </div>

                                    </div>

                                    {isClosed ? (
                                        <div className="mt-6 rounded-xl bg-red-50 p-4 text-center text-sm font-semibold text-red-700">
                                            Registration Closed
                                        </div>
                                    ) : isFull ? (
                                        <>
                                            <div className="mt-6 rounded-xl bg-red-50 p-4 text-center text-sm font-semibold text-red-700">
                                                All Seats Are Booked
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => openRegistration(true)}
                                                className="mt-4 w-full rounded-xl bg-[#542642] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#713653]"
                                            >
                                                Join Waiting List →
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => openRegistration(false)}
                                            className="mt-6 w-full rounded-xl bg-[#542642] px-5 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#713653]"
                                        >
                                            Register Now →
                                        </button>
                                    )}

                                    <p className="mt-4 text-center text-xs leading-6 text-[#93828a]">
                                        Registration is subject to the
                                        existing WBC registration process.
                                    </p>

                                </div>

                                {/* COMMUNITY MESSAGE */}
                                <div className="rounded-3xl bg-[#542642] p-7 text-white">

                                    <p className="text-xs font-bold uppercase tracking-widest text-pink-200">
                                        Women Business Club
                                    </p>

                                    <h3 className="mt-4 font-serif text-2xl italic">
                                        Connect. Collaborate. Create.
                                    </h3>

                                    <p className="mt-4 text-sm leading-7 text-pink-100">
                                        Be part of a community that supports
                                        women entrepreneurs and encourages
                                        meaningful business relationships.
                                    </p>

                                    <Link
                                        href="/register"
                                        className="mt-6 inline-block text-sm font-semibold text-white underline underline-offset-4 hover:text-pink-200"
                                    >
                                        Become a Member →
                                    </Link>

                                </div>

                            </div>
                        </aside>

                    </div>
                </section>

                {/* REGISTRATION SUCCESS MESSAGE */}
                {notice && (
                    <div className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800 shadow-xl">
                        {notice}
                    </div>
                )}

                {/* REGISTRATION MODAL */}
                {showForm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">

                        <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8">

                            <div className="flex items-start justify-between gap-4">

                                <div>
                                    <h2 className="text-2xl font-bold text-[#542642]">
                                        {isWaitingList
                                            ? "Join Waiting List"
                                            : "Event Registration"}
                                    </h2>

                                    <p className="mt-2 text-sm text-[#78636e]">
                                        {event.title}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeRegistration}
                                    disabled={submitting}
                                    aria-label="Close registration form"
                                    className="text-2xl text-gray-500 hover:text-gray-900 disabled:opacity-50"
                                >
                                    ×
                                </button>

                            </div>

                            <form
                                onSubmit={handleRegistration}
                                className="mt-7 space-y-5"
                            >

                                {/* WAITING LIST: MEMBER ONLY */}
                                {isWaitingList ? (
                                    <div className="rounded-xl bg-[#faf5f8] p-4">
                                        <p className="text-sm font-semibold text-[#542642]">
                                            WBC Member Waiting List
                                        </p>

                                        <p className="mt-2 text-sm leading-6 text-[#624c57]">
                                            An active, paid WBC membership
                                            and member login are required.
                                        </p>
                                    </div>
                                ) : (
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                                            Attendee Type
                                        </label>

                                        <select
                                            value={form.attendeeType}
                                            onChange={(e) => {
                                                setForm({
                                                    ...initialForm,
                                                    attendeeType: e.target.value,
                                                });

                                                setFormError("");
                                                setRequiresLogin(false);
                                            }}
                                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                        >
                                            <option value="Member">
                                                WBC Member
                                            </option>

                                            <option value="Non-Member">
                                                Non-Member
                                            </option>
                                        </select>
                                    </div>
                                )}

                                {form.attendeeType === "Member" ? (
                                    <div className="rounded-xl bg-[#faf5f8] p-4">
                                        <p className="text-sm leading-6 text-[#624c57]">
                                            Your name, email and phone number
                                            will be taken from your logged-in
                                            member profile. Active, paid
                                            membership is required.
                                        </p>
                                    </div>
                                ) : (
                                    !isWaitingList && (
                                        <>
                                            <div>
                                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                                    Full Name
                                                </label>

                                                <input
                                                    required
                                                    type="text"
                                                    maxLength={100}
                                                    value={form.fullName}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            fullName: e.target.value,
                                                        })
                                                    }
                                                    placeholder="Enter your full name"
                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                                    Email Address
                                                </label>

                                                <input
                                                    required
                                                    type="email"
                                                    maxLength={254}
                                                    value={form.email}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            email: e.target.value,
                                                        })
                                                    }
                                                    placeholder="Enter your email"
                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                                    Phone Number
                                                </label>

                                                <input
                                                    required
                                                    type="tel"
                                                    pattern="[0-9]{10}"
                                                    maxLength={10}
                                                    value={form.phone}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            phone: e.target.value.replace(/\D/g, ""),
                                                        })
                                                    }
                                                    placeholder="10 digit mobile number"
                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                                />
                                            </div>
                                        </>
                                    )
                                )}

                                {/* TICKET PRICE */}
                                {!isWaitingList && (
                                    <div className="rounded-xl bg-[#faf5f8] p-4">
                                        <p className="text-sm text-gray-600">
                                            Selected Ticket Price
                                        </p>

                                        <p className="mt-2 text-2xl font-bold text-[#542642]">
                                            {getTicketPrice() !== null
                                                ? formatPrice(getTicketPrice())
                                                : "Not announced"}
                                        </p>

                                        <p className="mt-3 text-xs leading-5 text-gray-500">
                                            Paid ticket transactions are
                                            currently in development demo mode.
                                            Real payment verification is
                                            required before issuing live paid
                                            tickets.
                                        </p>
                                    </div>
                                )}

                                {formError && (
                                    <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                        <p>{formError}</p>

                                        {requiresLogin && (
                                            <Link
                                                href="/login"
                                                onClick={() => {
                                                    try {
                                                        const returnUrl = new URL(
                                                            window.location.href
                                                        );

                                                        // Return to this event and reopen the
                                                        // same registration flow after login.
                                                        returnUrl.searchParams.set(
                                                            "register",
                                                            "1"
                                                        );

                                                        if (isWaitingList) {
                                                            returnUrl.searchParams.set(
                                                                "waitingList",
                                                                "1"
                                                            );
                                                        } else {
                                                            returnUrl.searchParams.delete(
                                                                "waitingList"
                                                            );
                                                        }

                                                        window.sessionStorage.setItem(
                                                            "wbcLoginReturnTo",
                                                            `${returnUrl.pathname}${returnUrl.search}${returnUrl.hash}`
                                                        );
                                                    } catch (storageError) {
                                                        console.warn(
                                                            "Could not save the event return path:",
                                                            storageError
                                                        );
                                                    }
                                                }}
                                                className="mt-2 inline-block font-semibold underline"
                                            >
                                                Login to your member account
                                            </Link>
                                        )}
                                    </div>
                                )}

                                <div className="flex flex-col gap-3 sm:flex-row">

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex-1 rounded-lg bg-[#542642] px-5 py-3 text-sm font-semibold text-white hover:bg-[#713653] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {submitting
                                            ? "Submitting..."
                                            : isWaitingList
                                                ? "Join Waiting List"
                                                : "Confirm Registration"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={closeRegistration}
                                        disabled={submitting}
                                        className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                </div>

                            </form>

                        </div>
                    </div>
                )}

            </main>

            {/* SUCCESSFUL REGISTRATION: PDF TICKET */}
            {ticketData && (
                <EventTicket
                    ticket={ticketData}
                    onClose={() => setTicketData(null)}
                />
            )}
        </>
    );
}


"use client";

import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";

const emptyForm = {
    title: "",
    date: "",
    time: "",
    location: "",
    type: "Workshop",
    totalSeats: "",
    memberTicketPrice: "",
    nonMemberTicketPrice: "",
    registrationDeadline: "",
};

const eventTypes = ["Workshop", "Networking", "Meetup", "Webinar", "Conference"];
const successfulPaymentStatuses = ["paid", "captured", "success", "completed"];

function formatDate(dateValue) {
    if (!dateValue) return "Not provided";

    const value = String(dateValue);
    const date = new Date(
        /^\d{4}-\d{2}-\d{2}$/.test(value)
            ? `${value}T00:00:00`
            : value
    );

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

function formatDateTime(dateValue) {
    if (!dateValue) return "Date not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return String(dateValue);

    return date.toLocaleString("en-IN");
}

function formatPrice(price) {
    if (price === undefined || price === null || price === "") {
        return "Not provided";
    }

    const amount = Number(price);

    if (!Number.isFinite(amount)) return "Not provided";

    return `₹${amount.toLocaleString("en-IN")}`;
}

function getTodayInIndia() {
    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find((part) => part.type === "year").value;
    const month = parts.find((part) => part.type === "month").value;
    const day = parts.find((part) => part.type === "day").value;

    return `${year}-${month}-${day}`;
}

function statusStyle(status) {
    if (
        [
            "Approved",
            "Upcoming",
            "Confirmed",
            "Sent",
            "Refunded (Demo)",
            "No Refund Required",
        ].includes(status)
    ) {
        return "bg-green-100 text-green-700";
    }

    if (
        [
            "Pending",
            "Registration Requested",
            "Waiting",
            "Pending Demo Refund",
            "Sending",
        ].includes(status)
    ) {
        return "bg-yellow-100 text-yellow-700";
    }

    if (status === "Invited") {
        return "bg-blue-100 text-blue-700";
    }

    if (["Rejected", "Cancelled", "Failed"].includes(status)) {
        return "bg-red-100 text-red-700";
    }

    return "bg-gray-100 text-gray-600";
}

// NORMALISE MEMBER / NON-MEMBER VALUES
function getAttendeeType(registration) {
    const value = String(registration?.attendeeType || "")
        .trim()
        .toLowerCase()
        .replace(/[\s_-]/g, "");

    if (value === "member") return "Member";
    if (value === "nonmember") return "Non-Member";

    return "Not provided";
}

function getAttendeeTypeKey(registration) {
    const type = getAttendeeType(registration);

    if (type === "Member") return "member";
    if (type === "Non-Member") return "non-member";

    return "unknown";
}

function getAttendeeCardStyle(registration) {
    const type = getAttendeeTypeKey(registration);

    if (type === "member") {
        return {
            card: "border-green-200 bg-green-50/70",
            badge: "border border-green-200 bg-green-100 text-green-800",
            label: "text-green-800",
            value: "text-green-950",
        };
    }

    if (type === "non-member") {
        return {
            card: "border-amber-200 bg-amber-50/70",
            badge: "border border-amber-200 bg-amber-100 text-amber-800",
            label: "text-amber-800",
            value: "text-amber-950",
        };
    }

    return {
        card: "border-gray-200 bg-gray-50",
        badge: "border border-gray-200 bg-gray-100 text-gray-700",
        label: "text-gray-600",
        value: "text-gray-900",
    };
}

function hasTicketBeenGenerated(registration) {
    return Boolean(
        registration.ticketId &&
        (registration.ticketIssued === true || registration.ticketIssuedAt)
    );
}

function isTicketIssued(registration) {
    const paymentStatus = String(
        registration.paymentStatus || ""
    ).toLowerCase();

    const paymentIsValid =
        paymentStatus === "not required" ||
        successfulPaymentStatuses.includes(paymentStatus);

    return (
        registration.status === "Confirmed" &&
        registration.eventCancellationStatus !== "Cancelled" &&
        hasTicketBeenGenerated(registration) &&
        paymentIsValid
    );
}

function getRegistrationNumber(registration) {
    return (
        registration.registrationNumberLabel ||
        registration.registrationNumber ||
        registration.registrationNo ||
        "Not generated"
    );
}

function getRegistrationId(registration) {
    return (
        registration.registrationId ||
        registration.registrationNumberLabel ||
        registration.registrationNumber ||
        registration.registrationNo ||
        "Not generated"
    );
}

function getTicketNumber(registration) {
    return registration.ticketNumber || "Not generated";
}

function normalizeId(value) {
    if (value === undefined || value === null) return "";

    if (typeof value === "object") {
        if (value._id) return normalizeId(value._id);
        if (value.id) return normalizeId(value.id);
        if (value.$oid) return String(value.$oid);
    }

    return String(value);
}

function getSafeEventId(event) {
    return normalizeId(event?.id || event?._id);
}

function getSafeRegistrationEventId(registration) {
    return normalizeId(registration?.eventId);
}

function PdfSafeText(value) {
    return String(value ?? "Not provided")
        .replace(/[₹]/g, "INR ")
        .replace(/[^\x20-\x7E]/g, "");
}

export default function AdminEventsPage() {
    const [events, setEvents] = useState([]);
    const [requests, setRequests] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [cancellationRequests, setCancellationRequests] = useState([]);
    const [waitlist, setWaitlist] = useState([]);

    const [registrationFilter, setRegistrationFilter] = useState("All");
    const [attendeeTypeFilter, setAttendeeTypeFilter] = useState("All");
    const [registrationSearch, setRegistrationSearch] = useState("");

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const [cancelTarget, setCancelTarget] = useState(null);
    const [cancelReason, setCancelReason] = useState("");

    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [actionId, setActionId] = useState("");
    const [exportingPdfId, setExportingPdfId] = useState("");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");
    const [loadError, setLoadError] = useState("");

    // LOAD ADMIN EVENT DATA
    const loadAllData = async () => {
        try {
            setLoadError("");

            const response = await fetch("/api/admin/events", {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load event data.");
            }

            setEvents(Array.isArray(data.events) ? data.events : []);
            setRequests(Array.isArray(data.requests) ? data.requests : []);
            setRegistrations(
                Array.isArray(data.registrations) ? data.registrations : []
            );
            setCancellationRequests(
                Array.isArray(data.cancellationRequests)
                    ? data.cancellationRequests
                    : []
            );
            setWaitlist(Array.isArray(data.waitlist) ? data.waitlist : []);
        } catch (error) {
            console.error("Admin events load error:", error);
            setLoadError(error.message || "Unable to load admin event data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAllData();
    }, []);

    const showFeedback = (text, type = "success") => {
        setMessage(text);
        setMessageType(type);
    };

    // GET REGISTRATIONS FOR A PARTICULAR EVENT
    const getEventRegistrations = (event) => {
        const eventId = getSafeEventId(event);
        const eventTitle = String(event.title || "");

        return registrations.filter((registration) => {
            const registrationEventId =
                getSafeRegistrationEventId(registration);

            if (eventId && registrationEventId) {
                return eventId === registrationEventId;
            }

            return String(registration.eventTitle || "") === eventTitle;
        });
    };

    // ADD / EDIT EVENT
    const handleSubmit = async (e) => {
        e.preventDefault();

        setIsSaving(true);
        setMessage("");

        try {
            const isEditing = Boolean(editingId);

            const response = await fetch("/api/admin/events", {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...(isEditing ? { id: editingId } : {}),
                    title: form.title.trim(),
                    date: form.date,
                    time: form.time,
                    location: form.location.trim(),
                    type: form.type,
                    totalSeats: Number(form.totalSeats),
                    memberTicketPrice: Number(form.memberTicketPrice),
                    nonMemberTicketPrice: Number(form.nonMemberTicketPrice),
                    registrationDeadline: form.registrationDeadline,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to save event.");
            }

            await loadAllData();

            setShowForm(false);
            setEditingId(null);
            setForm(emptyForm);

            showFeedback(
                isEditing
                    ? "Event updated successfully."
                    : "New event created successfully."
            );
        } catch (error) {
            console.error("Admin event save error:", error);
            showFeedback(error.message || "Unable to save event.", "error");
        } finally {
            setIsSaving(false);
        }
    };

    // OPEN ADD EVENT FORM
    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowForm(true);
        setMessage("");
    };

    // OPEN EDIT EVENT FORM
    const openEditForm = (event) => {
        if (event.status === "Cancelled") {
            showFeedback(
                "Cancelled events cannot be edited.",
                "error"
            );
            return;
        }

        setEditingId(event.id || event._id);

        setForm({
            title: event.title || "",
            date: event.date || "",
            time: event.time || "",
            location: event.location || event.venue || "",
            type: event.type || "Workshop",
            totalSeats: event.totalSeats ?? "",
            memberTicketPrice: event.memberTicketPrice ?? "",
            nonMemberTicketPrice: event.nonMemberTicketPrice ?? "",
            registrationDeadline: event.registrationDeadline || "",
        });

        setShowForm(true);
        setMessage("");
    };

    // CLOSE EVENT FORM
    const closeForm = () => {
        if (isSaving) return;

        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    // CANCEL ENTIRE EVENT
    const openCancelEventModal = (event) => {
        if (event.status === "Cancelled") {
            showFeedback(
                "This event is already cancelled.",
                "error"
            );
            return;
        }

        setCancelTarget(event);
        setCancelReason("");
        setMessage("");
    };

    const closeCancelEventModal = () => {
        if (actionId === "cancel-event") return;

        setCancelTarget(null);
        setCancelReason("");
    };

    const submitEventCancellation = async (e) => {
        e.preventDefault();

        if (!cancelTarget) return;

        const eventId = getSafeEventId(cancelTarget);
        const reason = cancelReason.trim();

        if (!reason || reason.length > 500) {
            showFeedback(
                "Please enter a cancellation reason (maximum 500 characters).",
                "error"
            );
            return;
        }

        const confirmed = window.confirm(
            `Cancel "${cancelTarget.title}"?\n\nAll registrations will be cancelled, tickets will become invalid, and eligible paid attendees will appear in the demo refund section.`
        );

        if (!confirmed) return;

        setActionId("cancel-event");
        setMessage("");

        try {
            const response = await fetch("/api/admin/events", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    action: "cancelEvent",
                    eventId,
                    reason,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to cancel event."
                );
            }

            setCancelTarget(null);
            setCancelReason("");

            await loadAllData();

            showFeedback(
                `${data.message} Registrations updated: ${data.cancelledCount}. Cancellation emails sent: ${data.cancellationEmailsSent}. Failed: ${data.cancellationEmailsFailed}.`
            );
        } catch (error) {
            console.error("Event cancellation error:", error);

            showFeedback(
                error.message || "Unable to cancel event.",
                "error"
            );
        } finally {
            setActionId("");
        }
    };

    // DEMO REFUND AND EMAIL RETRY ACTIONS
    const runRegistrationAction = async (
        action,
        registrationId,
        confirmationMessage
    ) => {
        const confirmed = window.confirm(confirmationMessage);

        if (!confirmed) return;

        setActionId(registrationId);
        setMessage("");

        try {
            const response = await fetch("/api/admin/events", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    action,
                    registrationId,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to process this action.");
            }

            await loadAllData();
            showFeedback(data.message || "Action completed successfully.");
        } catch (error) {
            console.error(`${action} error:`, error);
            showFeedback(
                error.message || "Unable to process this action.",
                "error"
            );
        } finally {
            setActionId("");
        }
    };

    const refundDemoPayment = (registration) => {
        const amount = formatPrice(registration.ticketPrice);

        runRegistrationAction(
            "refundDemo",
            registration.id || registration._id,
            `Record a DEMO refund of ${amount} for ${registration.fullName || "this attendee"}?\n\nThis only updates the demo database record. No actual money will be transferred.`
        );
    };

    const retryCancellationEmail = (registration) => {
        runRegistrationAction(
            "retryCancellationEmail",
            registration.id || registration._id,
            `Retry the event cancellation email for ${registration.fullName || "this attendee"}?`
        );
    };

    const retryRefundEmail = (registration) => {
        runRegistrationAction(
            "retryRefundEmail",
            registration.id || registration._id,
            `Retry the demo refund confirmation email for ${registration.fullName || "this attendee"}?`
        );
    };

    // EVENT PROPOSALS
    const updateRequestStatus = async (id, status) => {
        setActionId(id);
        setMessage("");

        try {
            const response = await fetch("/api/admin/events", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    action: "proposal",
                    id,
                    status,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to update event request.");
            }

            await loadAllData();
            showFeedback(data.message);
        } catch (error) {
            console.error("Proposal status error:", error);
            showFeedback(
                error.message || "Unable to update event proposal.",
                "error"
            );
        } finally {
            setActionId("");
        }
    };

    // INDIVIDUAL CANCELLATION REQUESTS
    const updateCancellationStatus = async (id, status) => {
        setActionId(id);
        setMessage("");

        try {
            const response = await fetch("/api/admin/events", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    action: "cancellation",
                    id,
                    status,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to update cancellation request."
                );
            }

            await loadAllData();
            showFeedback(data.message);
        } catch (error) {
            console.error("Cancellation status error:", error);
            showFeedback(
                error.message || "Unable to update cancellation request.",
                "error"
            );
        } finally {
            setActionId("");
        }
    };

    // WAITING LIST
    const inviteNextWaitingListMember = async (event) => {
        const eventId = getSafeEventId(event);

        if (!eventId) {
            showFeedback("Invalid event ID.", "error");
            return;
        }

        const confirmed = window.confirm(
            `Invite the next person from the waiting list for "${event.title}"?\n\nThis will mark that person as Invited in the admin records. No email or SMS notification is sent yet.`
        );

        if (!confirmed) return;

        setActionId(`waitlist-${eventId}`);
        setMessage("");

        try {
            const response = await fetch("/api/admin/events", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    action: "inviteNext",
                    eventId,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to invite the next waiting list member."
                );
            }

            await loadAllData();

            const attendeeName = data.attendee?.fullName;

            showFeedback(
                attendeeName
                    ? `${attendeeName} has been marked as Invited.`
                    : data.message || "Next waiting list member has been invited."
            );
        } catch (error) {
            console.error("Waiting list invitation error:", error);
            showFeedback(
                error.message || "Unable to update the waiting list.",
                "error"
            );
        } finally {
            setActionId("");
        }
    };

    // EVENT REGISTRATION PDF EXPORT
    const exportEventRegistrationsPDF = (event) => {
        const eventId = getSafeEventId(event);

        if (!eventId) {
            showFeedback("Unable to identify this event.", "error");
            return;
        }

        setExportingPdfId(eventId);
        setMessage("");

        try {
            // Export all registrations for this selected event.
            // The attendee type filter on screen does not limit the PDF.
            const eventRegistrations = getEventRegistrations(event);

            const doc = new jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4",
            });

            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            const margin = 14;
            const cardWidth = pageWidth - margin * 2;
            const contentWidth = cardWidth - 12;

            const eventTitle = String(event.title || "Event");

            const memberCount = eventRegistrations.filter(
                (item) => getAttendeeTypeKey(item) === "member"
            ).length;

            const nonMemberCount = eventRegistrations.filter(
                (item) => getAttendeeTypeKey(item) === "non-member"
            ).length;

            const confirmedCount = eventRegistrations.filter(
                (item) => item.status === "Confirmed"
            ).length;

            const cancelledCount = eventRegistrations.filter(
                (item) => item.status === "Cancelled"
            ).length;

            const issuedCount = eventRegistrations.filter(
                (item) => hasTicketBeenGenerated(item)
            ).length;

            const drawHeader = () => {
                doc.setFillColor(84, 38, 66);
                doc.rect(0, 0, pageWidth, 34, "F");

                doc.setTextColor(255, 255, 255);
                doc.setFont("helvetica", "bold");
                doc.setFontSize(17);
                doc.text("WOMEN BUSINESS CLUB", margin, 14);

                doc.setFontSize(10);
                doc.setFont("helvetica", "normal");
                doc.text("EVENT ATTENDEE REGISTRATION REPORT", margin, 23);

                doc.setTextColor(45, 45, 45);
            };

            drawHeader();

            let y = 43;

            doc.setFont("helvetica", "bold");
            doc.setFontSize(13);
            doc.setTextColor(84, 38, 66);

            const titleLines = doc.splitTextToSize(
                PdfSafeText(eventTitle),
                cardWidth
            );

            doc.text(titleLines, margin, y);
            y += titleLines.length * 6 + 2;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(75, 75, 75);

            const eventDetails = [
                `Event Date: ${formatDate(event.date)}`,
                `Event Time: ${String(event.time || "Not provided")}`,
                `Venue: ${String(event.location || event.venue || "Not provided")}`,
                `Event Status: ${event.status || "Not available"}`,
                `Report Generated: ${formatDateTime(new Date())}`,
            ];

            eventDetails.forEach((detail) => {
                const lines = doc.splitTextToSize(
                    PdfSafeText(detail),
                    cardWidth
                );

                doc.text(lines, margin, y);
                y += lines.length * 4.5;
            });

            y += 3;

            doc.setFillColor(248, 241, 245);
            doc.roundedRect(margin, y, cardWidth, 27, 3, 3, "F");

            doc.setFont("helvetica", "bold");
            doc.setFontSize(9);
            doc.setTextColor(84, 38, 66);

            doc.text(
                `Total Registrations: ${eventRegistrations.length}`,
                margin + 5,
                y + 7
            );

            doc.setFont("helvetica", "normal");
            doc.setTextColor(65, 65, 65);

            doc.text(
                `Members: ${memberCount}    Non-Members: ${nonMemberCount}`,
                margin + 5,
                y + 14
            );

            doc.text(
                `Confirmed: ${confirmedCount}    Cancelled: ${cancelledCount}    Tickets Generated: ${issuedCount}`,
                margin + 5,
                y + 21
            );

            y += 34;

            // LEGEND
            doc.setFont("helvetica", "bold");
            doc.setFontSize(8);
            doc.setTextColor(40, 110, 65);
            doc.text("GREEN = MEMBER", margin, y);

            doc.setTextColor(150, 95, 25);
            doc.text("AMBER = NON-MEMBER", margin + 42, y);

            y += 7;

            if (eventRegistrations.length === 0) {
                doc.setFont("helvetica", "normal");
                doc.setFontSize(10);
                doc.setTextColor(100, 100, 100);

                doc.text(
                    "No registrations have been received for this event yet.",
                    margin,
                    y + 5
                );
            }

            eventRegistrations.forEach((registration, index) => {
                const attendeeName = PdfSafeText(
                    registration.fullName || "Name not provided"
                );

                const attendeeType = getAttendeeType(registration);
                const attendeeTypeKey = getAttendeeTypeKey(registration);

                const ticketGenerated =
                    hasTicketBeenGenerated(registration);

                const ticketStatus = !ticketGenerated
                    ? "Not Generated"
                    : registration.status === "Cancelled"
                        ? "Generated - Invalidated"
                        : "Generated";

                const details = [
                    `Email: ${registration.email || "Not provided"}`,
                    `Phone: ${registration.phone || "Not provided"}`,
                    `Attendee Type: ${attendeeType}`,
                    `Unique Registration ID: ${getRegistrationId(registration)}`,
                    `Ticket Number: ${getTicketNumber(registration)}`,
                    `Unique Ticket ID: ${registration.ticketId || "Not generated"}`,
                    `Ticket Price: ${formatPrice(registration.ticketPrice)}`,
                    `Payment Status: ${registration.paymentStatus || "Not verified"}`,
                    `Registration Status: ${registration.status || "Registration Requested"}`,
                    `Ticket Status: ${ticketStatus}`,
                    `Registration Date: ${formatDateTime(registration.submittedAt)}`,
                    `Cancellation Request: ${registration.cancellationRequestStatus || "None"}`,
                    `Refund Status: ${registration.refundStatus || "Not applicable"}`,
                ];

                const headingLines = doc.splitTextToSize(
                    `${index + 1}. ${attendeeName} (${attendeeType})`,
                    contentWidth
                );

                const detailLines = details.flatMap((detail) =>
                    doc.splitTextToSize(PdfSafeText(detail), contentWidth)
                );

                const lineCount = headingLines.length + detailLines.length;
                const cardHeight = 10 + lineCount * 4.3 + 5;

                if (y + cardHeight > pageHeight - 17) {
                    doc.addPage();
                    y = 16;

                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(10);
                    doc.setTextColor(84, 38, 66);

                    const headerLines = doc.splitTextToSize(
                        `Registration Report - ${PdfSafeText(eventTitle)}`,
                        cardWidth
                    );

                    doc.text(headerLines, margin, y);
                    y += headerLines.length * 5 + 3;
                }

                // MEMBER = GREEN
                // NON-MEMBER = AMBER
                if (attendeeTypeKey === "member") {
                    doc.setDrawColor(160, 205, 175);
                    doc.setFillColor(240, 249, 243);
                } else if (attendeeTypeKey === "non-member") {
                    doc.setDrawColor(230, 195, 140);
                    doc.setFillColor(255, 248, 235);
                } else {
                    doc.setDrawColor(225, 215, 220);
                    doc.setFillColor(250, 250, 250);
                }

                doc.roundedRect(
                    margin,
                    y,
                    cardWidth,
                    cardHeight,
                    2,
                    2,
                    "FD"
                );

                let textY = y + 7;

                doc.setFont("helvetica", "bold");
                doc.setFontSize(9);

                if (attendeeTypeKey === "member") {
                    doc.setTextColor(40, 110, 65);
                } else if (attendeeTypeKey === "non-member") {
                    doc.setTextColor(145, 90, 20);
                } else {
                    doc.setTextColor(84, 38, 66);
                }

                doc.text(headingLines, margin + 5, textY);
                textY += headingLines.length * 4.3 + 2;

                doc.setFont("helvetica", "normal");
                doc.setFontSize(7.5);
                doc.setTextColor(55, 55, 55);

                detailLines.forEach((line) => {
                    doc.text(line, margin + 5, textY);
                    textY += 4.3;
                });

                y += cardHeight + 4;
            });

            const pageCount = doc.internal.getNumberOfPages();

            for (let page = 1; page <= pageCount; page++) {
                doc.setPage(page);

                doc.setFont("helvetica", "normal");
                doc.setFontSize(8);
                doc.setTextColor(120, 120, 120);

                doc.text(
                    `Women Business Club | Page ${page} of ${pageCount}`,
                    pageWidth / 2,
                    pageHeight - 7,
                    { align: "center" }
                );
            }

            const fileName =
                eventTitle
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, "") || "event";

            doc.save(
                `wbc-${fileName}-attendees-${getTodayInIndia()}.pdf`
            );

            showFeedback(
                eventRegistrations.length > 0
                    ? `PDF downloaded with ${eventRegistrations.length} attendee records.`
                    : "PDF downloaded. No registrations were found for this event."
            );
        } catch (error) {
            console.error("Registration PDF export error:", error);

            showFeedback(
                "Unable to generate the registration PDF. Please try again.",
                "error"
            );
        } finally {
            setExportingPdfId("");
        }
    };

    const exportSelectedEventPDF = () => {
        if (registrationFilter === "All") {
            showFeedback(
                "Please select an event before downloading its PDF.",
                "error"
            );
            return;
        }

        const selectedEvent = events.find(
            (event) => getSafeEventId(event) === registrationFilter
        );

        if (!selectedEvent) {
            showFeedback("Selected event was not found.", "error");
            return;
        }

        exportEventRegistrationsPDF(selectedEvent);
    };

    // EVENT AND REGISTRATION FILTERS
    const filteredEvents = events.filter((event) => {
        const title = String(event.title || "").toLowerCase();
        const location = String(
            event.location || event.venue || ""
        ).toLowerCase();

        const matchesSearch =
            title.includes(search.toLowerCase()) ||
            location.includes(search.toLowerCase());

        const matchesFilter =
            filter === "All" || event.status === filter;

        return matchesSearch && matchesFilter;
    });

    const selectedRegistrationEvent = events.find(
        (event) => getSafeEventId(event) === registrationFilter
    );

    const filteredRegistrations = registrations.filter((registration) => {
        const registrationEventId =
            getSafeRegistrationEventId(registration);

        const matchesEvent =
            registrationFilter === "All" ||
            (
                registrationEventId
                    ? registrationEventId === registrationFilter
                    : registration.eventTitle === selectedRegistrationEvent?.title
            );

        const matchesAttendeeType =
            attendeeTypeFilter === "All" ||
            getAttendeeType(registration) === attendeeTypeFilter;

        const searchValue = registrationSearch.trim().toLowerCase();

        const matchesSearch =
            !searchValue ||
            [
                registration.fullName,
                registration.email,
                registration.phone,
                registration.eventTitle,
                registration.ticketId,
                registration.ticketNumber,
                registration.registrationId,
                registration.registrationNumber,
                registration.registrationNumberLabel,
                registration.status,
                registration.attendeeType,
                registration.paymentStatus,
                registration.refundStatus,
            ].some((value) =>
                String(value || "").toLowerCase().includes(searchValue)
            );

        return matchesEvent && matchesAttendeeType && matchesSearch;
    });

    const registrationEventOptions = events
        .map((event) => ({
            id: getSafeEventId(event),
            title: event.title || "Untitled Event",
            date: event.date,
            status: event.status,
        }))
        .filter((event) => event.id);

    const selectedEventRegistrations = selectedRegistrationEvent
        ? getEventRegistrations(selectedRegistrationEvent)
        : [];

    const selectedMemberCount = selectedEventRegistrations.filter(
        (item) => getAttendeeTypeKey(item) === "member"
    ).length;

    const selectedNonMemberCount = selectedEventRegistrations.filter(
        (item) => getAttendeeTypeKey(item) === "non-member"
    ).length;

    const selectedConfirmedCount = selectedEventRegistrations.filter(
        (item) => item.status === "Confirmed"
    ).length;

    // EVENT-WIDE CANCELLATION RECORDS
    const eventCancellationRegistrations = registrations.filter(
        (registration) =>
            registration.eventCancellationStatus === "Cancelled"
    );

    const pendingCount = requests.filter(
        (request) => request.status === "Pending"
    ).length;

    const pendingCancellationCount = cancellationRequests.filter(
        (request) => request.status === "Pending"
    ).length;

    const upcomingCount = events.filter(
        (event) => event.status === "Upcoming"
    ).length;

    const cancelledEventCount = events.filter(
        (event) => event.status === "Cancelled"
    ).length;

    const totalRegistrations = registrations.length;

    const totalWaitingCount = waitlist.filter(
        (entry) => entry.status === "Waiting"
    ).length;

    const totalInvitedCount = waitlist.filter(
        (entry) => entry.status === "Invited"
    ).length;

    const paidDemoRefundPendingCount = eventCancellationRegistrations.filter(
        (registration) =>
            registration.refundStatus === "Pending Demo Refund"
    ).length;

    const demoRefundedCount = eventCancellationRegistrations.filter(
        (registration) =>
            registration.refundStatus === "Refunded (Demo)"
    ).length;

    // PAGE
    return (
        <div className="space-y-8">
            {/* HEADING */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-[#542642]">
                        Manage Events
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Create, update and manage Women Business Club events.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openAddForm}
                    className="rounded-lg bg-[#542642] px-5 py-3 text-sm font-semibold text-white hover:bg-[#713653]"
                >
                    + Add New Event
                </button>
            </div>

            {/* MESSAGES */}
            {message && (
                <div
                    className={`rounded-lg p-3 text-sm font-medium ${messageType === "error"
                        ? "bg-red-50 text-red-700"
                        : "bg-green-50 text-green-700"
                        }`}
                >
                    {message}
                </div>
            )}

            {loadError && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {loadError}

                    <button
                        type="button"
                        onClick={loadAllData}
                        className="ml-2 font-semibold underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* SUMMARY */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Total Events</p>
                    <h2 className="mt-2 text-2xl font-bold text-[#542642]">
                        {events.length}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Upcoming Events</p>
                    <h2 className="mt-2 text-2xl font-bold text-blue-600">
                        {upcomingCount}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Cancelled Events</p>
                    <h2 className="mt-2 text-2xl font-bold text-red-600">
                        {cancelledEventCount}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Pending Requests</p>
                    <h2 className="mt-2 text-2xl font-bold text-yellow-600">
                        {pendingCount}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Total Registrations</p>
                    <h2 className="mt-2 text-2xl font-bold text-green-600">
                        {totalRegistrations}
                    </h2>
                </div>
            </div>

            {/* EVENT REGISTRATIONS */}
            <section className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-bold text-[#542642]">
                            Event Registrations & Tickets
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Select an event to view its attendees, membership
                            type, registration IDs and ticket information.
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <select
                            value={registrationFilter}
                            onChange={(e) => {
                                setRegistrationFilter(e.target.value);
                                setAttendeeTypeFilter("All");
                                setRegistrationSearch("");
                            }}
                            className="rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                        >
                            <option value="All">Select Event</option>

                            {registrationEventOptions.map((event) => (
                                <option key={event.id} value={event.id}>
                                    {event.title} - {formatDate(event.date)}
                                    {event.status === "Cancelled"
                                        ? " (Cancelled)"
                                        : ""}
                                </option>
                            ))}
                        </select>

                        <button
                            type="button"
                            onClick={exportSelectedEventPDF}
                            disabled={
                                registrationFilter === "All" ||
                                Boolean(exportingPdfId)
                            }
                            className="rounded-lg bg-[#542642] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#713653] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {exportingPdfId
                                ? "Preparing PDF..."
                                : "Download Attendee PDF"}
                        </button>
                    </div>
                </div>

                {/* SELECTED EVENT DETAILS */}
                {selectedRegistrationEvent ? (
                    <div className="mb-5 rounded-xl border border-[#d9bdcb] bg-[#fffaf7] p-4 sm:p-5">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-[#a34f75]">
                                    Currently Selected Event
                                </p>

                                <h3 className="mt-2 text-xl font-bold text-[#542642]">
                                    {selectedRegistrationEvent.title}
                                </h3>

                                <p className="mt-2 text-sm text-gray-600">
                                    {formatDate(selectedRegistrationEvent.date)}
                                    {" · "}
                                    {selectedRegistrationEvent.time || "Time not provided"}
                                </p>

                                <p className="mt-1 text-sm text-gray-600">
                                    {selectedRegistrationEvent.location ||
                                        selectedRegistrationEvent.venue ||
                                        "Venue not provided"}
                                </p>
                            </div>

                            <span
                                className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                    selectedRegistrationEvent.status
                                )}`}
                            >
                                {selectedRegistrationEvent.status || "Unknown"}
                            </span>
                        </div>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-lg bg-white p-3">
                                <p className="text-xs text-gray-500">
                                    Total Attendees
                                </p>
                                <p className="mt-1 text-xl font-bold text-[#542642]">
                                    {selectedEventRegistrations.length}
                                </p>
                            </div>

                            <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                                <p className="text-xs font-semibold text-green-700">
                                    Members
                                </p>
                                <p className="mt-1 text-xl font-bold text-green-800">
                                    {selectedMemberCount}
                                </p>
                            </div>

                            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                                <p className="text-xs font-semibold text-amber-700">
                                    Non-Members
                                </p>
                                <p className="mt-1 text-xl font-bold text-amber-800">
                                    {selectedNonMemberCount}
                                </p>
                            </div>

                            <div className="rounded-lg bg-blue-50 p-3">
                                <p className="text-xs font-semibold text-blue-700">
                                    Confirmed
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-800">
                                    {selectedConfirmedCount}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mb-5 rounded-lg border border-dashed border-[#d9bdcb] bg-[#fffaf7] p-5 text-center">
                        <p className="font-semibold text-[#542642]">
                            Select an event to view its attendees
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            The selected event name and attendee details will
                            appear here.
                        </p>
                    </div>
                )}

                {/* MEMBER / NON-MEMBER LEGEND */}
                <div className="mb-5 flex flex-wrap gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-800">
                        <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
                        Member
                    </span>

                    <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                        Non-Member
                    </span>
                </div>

                {/* SEARCH AND ATTENDEE FILTERS */}
                <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px]">
                    <input
                        type="text"
                        value={registrationSearch}
                        onChange={(e) => setRegistrationSearch(e.target.value)}
                        placeholder="Search by name, email, phone, Ticket Number or Registration ID..."
                        className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                    />

                    <select
                        value={attendeeTypeFilter}
                        onChange={(e) => setAttendeeTypeFilter(e.target.value)}
                        className="rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                    >
                        <option value="All">All Attendees</option>
                        <option value="Member">Members Only</option>
                        <option value="Non-Member">Non-Members Only</option>
                    </select>
                </div>

                {/* ATTENDEE SUMMARY */}
                <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg bg-[#F8F1F5] p-4">
                        <p className="text-sm text-gray-500">
                            Displayed Registrations
                        </p>
                        <p className="mt-2 text-2xl font-bold text-[#542642]">
                            {filteredRegistrations.length}
                        </p>
                    </div>

                    <div className="rounded-lg bg-green-50 p-4">
                        <p className="text-sm text-gray-500">
                            Tickets Issued
                        </p>
                        <p className="mt-2 text-2xl font-bold text-green-700">
                            {
                                filteredRegistrations.filter((registration) =>
                                    isTicketIssued(registration)
                                ).length
                            }
                        </p>
                    </div>

                    <div className="rounded-lg bg-yellow-50 p-4">
                        <p className="text-sm text-gray-500">
                            Pending Registrations
                        </p>
                        <p className="mt-2 text-2xl font-bold text-yellow-700">
                            {
                                filteredRegistrations.filter(
                                    (registration) =>
                                        registration.status === "Registration Requested"
                                ).length
                            }
                        </p>
                    </div>

                    <div className="rounded-lg bg-blue-50 p-4">
                        <p className="text-sm text-gray-500">
                            Confirmed Registrations
                        </p>
                        <p className="mt-2 text-2xl font-bold text-blue-700">
                            {
                                filteredRegistrations.filter(
                                    (registration) =>
                                        registration.status === "Confirmed"
                                ).length
                            }
                        </p>
                    </div>
                </div>

                {/* SCANNER INFORMATION */}
                <div className="mb-5 rounded-lg border border-[#ead7e0] bg-[#fffaf7] p-4">
                    <p className="text-sm font-semibold text-[#542642]">
                        Event QR Verification
                    </p>

                    <p className="mt-1 text-xs leading-6 text-[#75445b]">
                        The attendee's Event Ticket contains a QR code.
                        Actual QR scanning, registration verification and
                        check-in must be performed through the authorised
                        event scanning application. This admin page displays
                        registration records and is not the scanner.
                    </p>
                </div>

                {/* REGISTRATION CARDS */}
                {loading ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                        Loading registrations...
                    </p>
                ) : filteredRegistrations.length > 0 ? (
                    <div className="space-y-4">
                        {filteredRegistrations.map((registration) => {
                            const ticketGenerated =
                                hasTicketBeenGenerated(registration);

                            const ticketCurrentlyValid =
                                isTicketIssued(registration);

                            const id =
                                registration.id || registration._id;

                            const hasActiveCancellation = [
                                "Pending",
                                "Approved",
                            ].includes(registration.cancellationRequestStatus);

                            const attendeeType =
                                getAttendeeType(registration);

                            const cardStyle =
                                getAttendeeCardStyle(registration);

                            return (
                                <div
                                    key={id}
                                    className={`rounded-xl border p-4 shadow-sm transition sm:p-5 ${cardStyle.card}`}
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-bold text-gray-900">
                                                    {registration.fullName ||
                                                        "Name not provided"}
                                                </h3>

                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-extrabold ${cardStyle.badge}`}
                                                >
                                                    {attendeeType === "Not provided"
                                                        ? "TYPE NOT PROVIDED"
                                                        : attendeeType.toUpperCase()}
                                                </span>
                                            </div>

                                            <p className="mt-2 text-sm font-medium text-[#542642]">
                                                {registration.eventTitle ||
                                                    "Event title not available"}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <span
                                                className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                    registration.status
                                                )}`}
                                            >
                                                {registration.status ||
                                                    "Registration Requested"}
                                            </span>

                                            <span
                                                className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${ticketGenerated
                                                    ? registration.status === "Cancelled"
                                                        ? "bg-red-100 text-red-700"
                                                        : "bg-green-100 text-green-700"
                                                    : "bg-gray-100 text-gray-600"
                                                    }`}
                                            >
                                                {ticketGenerated
                                                    ? registration.status === "Cancelled"
                                                        ? "Ticket Invalidated"
                                                        : "Ticket Issued"
                                                    : "Ticket Not Issued"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* TICKET AND REGISTRATION IDs */}
                                    <div
                                        className={`mt-4 rounded-xl border p-4 ${cardStyle.card}`}
                                    >
                                        <p
                                            className={`text-xs font-bold uppercase tracking-wider ${cardStyle.label}`}
                                        >
                                            Unique Ticket ID
                                        </p>

                                        {ticketGenerated ? (
                                            <p
                                                className={`mt-2 break-all text-lg font-bold tracking-wide ${cardStyle.value}`}
                                            >
                                                {registration.ticketId}
                                            </p>
                                        ) : (
                                            <p className="mt-2 text-sm font-semibold text-gray-500">
                                                Ticket Not Issued Yet
                                            </p>
                                        )}

                                        {ticketGenerated &&
                                            registration.ticketIssuedAt && (
                                                <p className="mt-2 text-xs text-gray-500">
                                                    Issued:{" "}
                                                    {formatDateTime(
                                                        registration.ticketIssuedAt
                                                    )}
                                                </p>
                                            )}

                                        <div className="mt-4 grid gap-3 border-t border-black/10 pt-3 sm:grid-cols-3">
                                            <div>
                                                <p className="text-xs font-semibold text-gray-500">
                                                    UNIQUE REGISTRATION ID
                                                </p>
                                                <p className="mt-1 break-all text-sm font-bold text-[#542642]">
                                                    {getRegistrationId(registration)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold text-gray-500">
                                                    TICKET NUMBER
                                                </p>
                                                <p className="mt-1 break-all text-sm font-bold text-[#542642]">
                                                    {getTicketNumber(registration)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold text-gray-500">
                                                    REGISTRATION NUMBER
                                                </p>
                                                <p className="mt-1 break-all text-sm font-bold text-[#542642]">
                                                    {getRegistrationNumber(registration)}
                                                </p>
                                            </div>
                                        </div>

                                        {!ticketCurrentlyValid && ticketGenerated && (
                                            <p className="mt-3 text-xs font-semibold text-red-700">
                                                This ticket is not currently valid for entry.
                                            </p>
                                        )}
                                    </div>

                                    {/* ATTENDEE DETAILS */}
                                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                        <div>
                                            <p className={`text-xs ${cardStyle.label}`}>
                                                Email
                                            </p>
                                            <p className="mt-1 break-all text-sm font-medium text-gray-800">
                                                {registration.email || "Not provided"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className={`text-xs ${cardStyle.label}`}>
                                                Phone
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-800">
                                                {registration.phone || "Not provided"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className={`text-xs ${cardStyle.label}`}>
                                                Attendee Type
                                            </p>
                                            <p className={`mt-1 text-sm font-bold ${cardStyle.value}`}>
                                                {attendeeType}
                                            </p>
                                        </div>

                                        <div>
                                            <p className={`text-xs ${cardStyle.label}`}>
                                                Ticket Price
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-[#542642]">
                                                {formatPrice(registration.ticketPrice)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Payment Status
                                            </p>
                                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                                {registration.paymentStatus ||
                                                    "Not verified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Registration Date
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-800">
                                                {formatDateTime(registration.submittedAt)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Cancellation Request
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-800">
                                                {registration.cancellationRequestStatus ||
                                                    "None"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Refund Status
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-800">
                                                {registration.refundStatus ||
                                                    "Not applicable"}
                                            </p>
                                        </div>
                                    </div>

                                    {hasActiveCancellation && (
                                        <div className="mt-5 rounded-lg border border-yellow-200 bg-yellow-50 p-3">
                                            <p className="text-sm font-semibold text-yellow-800">
                                                Cancellation Request Active
                                            </p>
                                            <p className="mt-1 text-xs text-yellow-700">
                                                This registration has an active cancellation request.
                                            </p>
                                        </div>
                                    )}

                                    {registration.eventCancellationStatus === "Cancelled" && (
                                        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
                                            <p className="text-sm font-semibold text-red-700">
                                                Event Cancelled
                                            </p>
                                            <p className="mt-1 text-xs text-red-600">
                                                Reason:{" "}
                                                {registration.eventCancellationReason ||
                                                    "Not provided"}
                                            </p>
                                            <p className="mt-1 text-xs text-red-600">
                                                Cancellation email:{" "}
                                                {registration.eventCancellationEmailStatus ||
                                                    "Pending"}
                                            </p>
                                        </div>
                                    )}

                                    {registration.status === "Cancelled" && (
                                        <div className="mt-4 rounded-lg bg-red-50 p-3">
                                            <p className="text-sm font-semibold text-red-700">
                                                Registration Cancelled
                                            </p>
                                            <p className="mt-1 text-xs text-red-600">
                                                Cancelled on:{" "}
                                                {formatDateTime(
                                                    registration.cancelledAt ||
                                                    registration.eventCancelledAt
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-xl bg-gray-50 p-8 text-center">
                        <h3 className="font-semibold text-gray-700">
                            No Registrations Found
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">
                            Select another event, change the attendee filter
                            or search term.
                        </p>
                    </div>
                )}
            </section>

            {/* EVENT WAITING LIST */}
            <section className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-bold text-[#542642]">
                            Event Waiting List
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            View the waiting queue and invite the next person
                            when a seat becomes available.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadAllData}
                        disabled={loading}
                        className="rounded-lg border border-[#542642] px-4 py-2.5 text-sm font-semibold text-[#542642] hover:bg-[#F8F1F5] disabled:opacity-50"
                    >
                        Refresh Waiting List
                    </button>
                </div>

                <div className="mb-5 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-[#F8F1F5] p-4">
                        <p className="text-sm text-gray-500">Total Entries</p>
                        <p className="mt-2 text-2xl font-bold text-[#542642]">
                            {waitlist.length}
                        </p>
                    </div>

                    <div className="rounded-lg bg-yellow-50 p-4">
                        <p className="text-sm text-gray-500">Waiting</p>
                        <p className="mt-2 text-2xl font-bold text-yellow-700">
                            {totalWaitingCount}
                        </p>
                    </div>

                    <div className="rounded-lg bg-blue-50 p-4">
                        <p className="text-sm text-gray-500">Invited</p>
                        <p className="mt-2 text-2xl font-bold text-blue-700">
                            {totalInvitedCount}
                        </p>
                    </div>
                </div>

                <div className="mb-5 rounded-lg border border-blue-100 bg-blue-50 p-4">
                    <p className="text-sm font-semibold text-blue-800">
                        How invitations work
                    </p>
                    <p className="mt-1 text-xs leading-6 text-blue-700">
                        The Invite Next action marks the earliest waiting
                        entry as Invited. The invitation notification and
                        member acceptance flow are separate.
                    </p>
                </div>

                {loading ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                        Loading waiting list...
                    </p>
                ) : waitlist.length > 0 ? (
                    <div className="space-y-5">
                        {events.map((event) => {
                            const eventId = getSafeEventId(event);

                            const eventEntries = waitlist
                                .filter(
                                    (entry) =>
                                        normalizeId(entry.eventId) === eventId
                                )
                                .sort((a, b) => {
                                    const dateA = new Date(
                                        a.joinedAt || a.createdAt || 0
                                    ).getTime();

                                    const dateB = new Date(
                                        b.joinedAt || b.createdAt || 0
                                    ).getTime();

                                    return dateA - dateB;
                                });

                            if (eventEntries.length === 0) return null;

                            const waitingEntries = eventEntries.filter(
                                (entry) => entry.status === "Waiting"
                            );

                            const invitedEntries = eventEntries.filter(
                                (entry) => entry.status === "Invited"
                            );

                            const waitlistActionId = `waitlist-${eventId}`;
                            const isBusy = actionId === waitlistActionId;

                            return (
                                <div
                                    key={eventId}
                                    className="rounded-xl border border-gray-200 p-4 sm:p-5"
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <h3 className="font-bold text-[#542642]">
                                                {event.title}
                                            </h3>

                                            <p className="mt-1 text-sm text-gray-500">
                                                {formatDate(event.date)} · {event.time}
                                            </p>

                                            <p className="mt-1 text-sm text-gray-500">
                                                {event.location ||
                                                    event.venue ||
                                                    "Location not provided"}
                                            </p>
                                        </div>

                                        <span
                                            className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                event.status
                                            )}`}
                                        >
                                            {event.status || "Unknown"}
                                        </span>
                                    </div>

                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-lg bg-yellow-50 p-3">
                                            <p className="text-xs text-gray-500">
                                                Members Waiting
                                            </p>
                                            <p className="mt-1 text-xl font-bold text-yellow-700">
                                                {waitingEntries.length}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-blue-50 p-3">
                                            <p className="text-xs text-gray-500">
                                                Members Invited
                                            </p>
                                            <p className="mt-1 text-xl font-bold text-blue-700">
                                                {invitedEntries.length}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                inviteNextWaitingListMember(event)
                                            }
                                            disabled={
                                                Boolean(actionId) ||
                                                waitingEntries.length === 0 ||
                                                event.status !== "Upcoming"
                                            }
                                            className="rounded-lg bg-[#542642] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#713653] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {isBusy ? "Inviting..." : "Invite Next"}
                                        </button>

                                        {waitingEntries.length === 0 && (
                                            <p className="mt-2 text-xs text-gray-500">
                                                No members are currently waiting
                                                for this event.
                                            </p>
                                        )}

                                        {event.status !== "Upcoming" && (
                                            <p className="mt-2 text-xs text-gray-500">
                                                Invitations are available only
                                                for upcoming events.
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-5 border-t pt-4">
                                        <h4 className="mb-3 text-sm font-bold text-gray-800">
                                            Waiting Queue
                                        </h4>

                                        {waitingEntries.length > 0 ? (
                                            <div className="space-y-3">
                                                {waitingEntries.map(
                                                    (entry, index) => {
                                                        const entryId =
                                                            entry.id || entry._id;

                                                        return (
                                                            <div
                                                                key={entryId}
                                                                className="rounded-lg border border-yellow-100 bg-yellow-50/50 p-4"
                                                            >
                                                                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                                                    <div>
                                                                        <p className="text-sm font-bold text-gray-800">
                                                                            {index + 1}.{" "}
                                                                            {entry.fullName ||
                                                                                "Name not provided"}
                                                                        </p>

                                                                        <p className="mt-1 break-all text-xs text-gray-500">
                                                                            {entry.email ||
                                                                                "Email not provided"}
                                                                        </p>
                                                                    </div>

                                                                    <span
                                                                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                                            entry.status
                                                                        )}`}
                                                                    >
                                                                        {entry.status}
                                                                    </span>
                                                                </div>

                                                                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                                                                    <p className="text-xs text-gray-600">
                                                                        Phone:{" "}
                                                                        {entry.phone ||
                                                                            "Not provided"}
                                                                    </p>

                                                                    <p className="text-xs text-gray-600">
                                                                        Type:{" "}
                                                                        {getAttendeeType(entry)}
                                                                    </p>

                                                                    <p className="text-xs text-gray-600">
                                                                        Joined:{" "}
                                                                        {formatDateTime(
                                                                            entry.joinedAt ||
                                                                            entry.createdAt
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                )}
                                            </div>
                                        ) : (
                                            <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                                                No members are waiting in the queue.
                                            </p>
                                        )}
                                    </div>

                                    {invitedEntries.length > 0 && (
                                        <div className="mt-5 border-t pt-4">
                                            <h4 className="mb-3 text-sm font-bold text-gray-800">
                                                Already Invited
                                            </h4>

                                            <div className="space-y-3">
                                                {invitedEntries.map((entry) => {
                                                    const entryId =
                                                        entry.id || entry._id;

                                                    return (
                                                        <div
                                                            key={entryId}
                                                            className="rounded-lg border border-blue-100 bg-blue-50/50 p-4"
                                                        >
                                                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                                                <div>
                                                                    <p className="text-sm font-bold text-gray-800">
                                                                        {entry.fullName ||
                                                                            "Name not provided"}
                                                                    </p>

                                                                    <p className="mt-1 break-all text-xs text-gray-500">
                                                                        {entry.email ||
                                                                            "Email not provided"}
                                                                    </p>
                                                                </div>

                                                                <span
                                                                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                                        entry.status
                                                                    )}`}
                                                                >
                                                                    {entry.status}
                                                                </span>
                                                            </div>

                                                            <div className="mt-3 grid gap-2 sm:grid-cols-3">
                                                                <p className="text-xs text-gray-600">
                                                                    Phone:{" "}
                                                                    {entry.phone ||
                                                                        "Not provided"}
                                                                </p>

                                                                <p className="text-xs text-gray-600">
                                                                    Type:{" "}
                                                                    {getAttendeeType(entry)}
                                                                </p>

                                                                <p className="text-xs text-gray-600">
                                                                    Invited:{" "}
                                                                    {formatDateTime(entry.invitedAt)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-xl bg-gray-50 p-8 text-center">
                        <h3 className="font-semibold text-gray-700">
                            No Waiting List Entries
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">
                            Members who join an event waiting list will appear here.
                        </p>
                    </div>
                )}
            </section>

            {/* EVENT-WIDE CANCELLATION AND REFUND RECORDS */}
            <section className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="mb-5">
                    <h2 className="text-lg font-bold text-[#542642]">
                        Event Cancellation & Demo Refunds
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Review all attendees affected by an event cancellation,
                        manage demo refund records and retry failed emails.
                    </p>
                </div>

                <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg bg-[#F8F1F5] p-4">
                        <p className="text-sm text-gray-500">
                            Affected Registrations
                        </p>
                        <p className="mt-2 text-2xl font-bold text-[#542642]">
                            {eventCancellationRegistrations.length}
                        </p>
                    </div>

                    <div className="rounded-lg bg-yellow-50 p-4">
                        <p className="text-sm text-gray-500">
                            Demo Refund Pending
                        </p>
                        <p className="mt-2 text-2xl font-bold text-yellow-700">
                            {paidDemoRefundPendingCount}
                        </p>
                    </div>

                    <div className="rounded-lg bg-green-50 p-4">
                        <p className="text-sm text-gray-500">
                            Demo Refund Recorded
                        </p>
                        <p className="mt-2 text-2xl font-bold text-green-700">
                            {demoRefundedCount}
                        </p>
                    </div>

                    <div className="rounded-lg bg-blue-50 p-4">
                        <p className="text-sm text-gray-500">
                            Cancellation Email Failed
                        </p>
                        <p className="mt-2 text-2xl font-bold text-blue-700">
                            {
                                eventCancellationRegistrations.filter(
                                    (item) =>
                                        item.eventCancellationEmailStatus === "Failed"
                                ).length
                            }
                        </p>
                    </div>
                </div>

                <div className="mb-5 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                    <p className="text-sm font-semibold text-yellow-800">
                        Demo refund notice
                    </p>
                    <p className="mt-1 text-xs leading-6 text-yellow-700">
                        The Refund Demo Payment action records a demo refund
                        in the database and sends a confirmation email. It
                        does not transfer money or initiate a real payment
                        gateway refund.
                    </p>
                </div>

                {loading ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                        Loading event cancellation records...
                    </p>
                ) : eventCancellationRegistrations.length > 0 ? (
                    <div className="space-y-4">
                        {eventCancellationRegistrations.map((registration) => {
                            const id = registration.id || registration._id;

                            const refundPending =
                                registration.refundStatus === "Pending Demo Refund";

                            const alreadyRefunded =
                                registration.refundStatus === "Refunded (Demo)";

                            const emailFailed =
                                registration.eventCancellationEmailStatus === "Failed";

                            const refundEmailFailed =
                                registration.refundEmailStatus === "Failed";

                            const cardStyle =
                                getAttendeeCardStyle(registration);

                            return (
                                <div
                                    key={id}
                                    className={`rounded-xl border p-4 sm:p-5 ${cardStyle.card}`}
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <h3 className="font-bold text-gray-800">
                                                {registration.fullName ||
                                                    "Name not provided"}
                                            </h3>

                                            <p className="mt-1 text-sm text-[#542642]">
                                                {registration.eventTitle ||
                                                    "Event title not available"}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${cardStyle.badge}`}
                                            >
                                                {getAttendeeType(registration)}
                                            </span>

                                            <span className="w-fit rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                                                Event Cancelled
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Email
                                            </p>
                                            <p className="mt-1 break-all text-sm font-medium text-gray-700">
                                                {registration.email || "Not provided"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Phone
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-700">
                                                {registration.phone || "Not provided"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Attendee Type
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-700">
                                                {getAttendeeType(registration)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Ticket Amount
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-[#542642]">
                                                {formatPrice(registration.ticketPrice)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Payment Status
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-700">
                                                {registration.paymentStatus ||
                                                    "Not verified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Refund Status
                                            </p>
                                            <p className="mt-1">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                        registration.refundStatus
                                                    )}`}
                                                >
                                                    {registration.refundStatus ||
                                                        "Not applicable"}
                                                </span>
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Cancellation Email
                                            </p>
                                            <p className="mt-1">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                        registration.eventCancellationEmailStatus
                                                    )}`}
                                                >
                                                    {registration.eventCancellationEmailStatus ||
                                                        "Pending"}
                                                </span>
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Refund Email
                                            </p>
                                            <p className="mt-1">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                        registration.refundEmailStatus
                                                    )}`}
                                                >
                                                    {registration.refundEmailStatus ||
                                                        "Not sent"}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    {registration.eventCancellationReason && (
                                        <div className="mt-4 rounded-lg bg-white/70 p-3">
                                            <p className="text-xs font-semibold text-gray-600">
                                                Event Cancellation Reason
                                            </p>
                                            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                                                {registration.eventCancellationReason}
                                            </p>
                                        </div>
                                    )}

                                    {registration.demoRefundReference && (
                                        <div className="mt-4 rounded-lg border border-green-100 bg-green-50 p-3">
                                            <p className="text-xs font-semibold text-green-800">
                                                Demo Refund Reference
                                            </p>
                                            <p className="mt-1 break-all text-sm font-bold text-green-700">
                                                {registration.demoRefundReference}
                                            </p>
                                            <p className="mt-1 text-xs text-green-700">
                                                Recorded:{" "}
                                                {formatDateTime(
                                                    registration.demoRefundedAt
                                                )}
                                            </p>
                                        </div>
                                    )}

                                    {emailFailed && (
                                        <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3">
                                            <p className="text-sm font-semibold text-red-700">
                                                Cancellation email failed
                                            </p>
                                            <p className="mt-1 break-words text-xs text-red-600">
                                                {registration.eventCancellationEmailError ||
                                                    "Email delivery failed."}
                                            </p>
                                        </div>
                                    )}

                                    {refundEmailFailed && (
                                        <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3">
                                            <p className="text-sm font-semibold text-red-700">
                                                Refund email failed
                                            </p>
                                            <p className="mt-1 break-words text-xs text-red-600">
                                                {registration.refundEmailError ||
                                                    "Email delivery failed."}
                                            </p>
                                        </div>
                                    )}

                                    <div className="mt-5 flex flex-wrap gap-2 border-t border-black/10 pt-4">
                                        {refundPending && (
                                            <button
                                                type="button"
                                                disabled={Boolean(actionId)}
                                                onClick={() =>
                                                    refundDemoPayment(registration)
                                                }
                                                className="rounded-lg bg-[#542642] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#713653] disabled:opacity-50"
                                            >
                                                {actionId === id
                                                    ? "Processing..."
                                                    : "Refund Demo Payment"}
                                            </button>
                                        )}

                                        {alreadyRefunded && (
                                            <span className="rounded-lg bg-green-100 px-4 py-2.5 text-sm font-semibold text-green-700">
                                                Demo Refund Recorded
                                            </span>
                                        )}

                                        {registration.refundStatus === "No Refund Required" && (
                                            <span className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700">
                                                No Refund Required
                                            </span>
                                        )}

                                        {emailFailed && (
                                            <button
                                                type="button"
                                                disabled={Boolean(actionId)}
                                                onClick={() =>
                                                    retryCancellationEmail(registration)
                                                }
                                                className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                {actionId === id
                                                    ? "Retrying..."
                                                    : "Retry Cancellation Email"}
                                            </button>
                                        )}

                                        {refundEmailFailed && alreadyRefunded && (
                                            <button
                                                type="button"
                                                disabled={Boolean(actionId)}
                                                onClick={() =>
                                                    retryRefundEmail(registration)
                                                }
                                                className="rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                                            >
                                                {actionId === id
                                                    ? "Retrying..."
                                                    : "Retry Refund Email"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-xl bg-gray-50 p-8 text-center">
                        <h3 className="font-semibold text-gray-700">
                            No Event Cancellation Records
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">
                            Attendees affected by an event-wide cancellation
                            will appear here.
                        </p>
                    </div>
                )}
            </section>

            {/* INDIVIDUAL CANCELLATION REQUESTS */}
            <section className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="mb-5">
                    <h2 className="text-lg font-bold text-[#542642]">
                        Member Cancellation Requests
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Review cancellation requests submitted individually by members.
                    </p>
                </div>

                <div className="mb-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg bg-[#F8F1F5] p-4">
                        <p className="text-sm text-gray-500">Total Requests</p>
                        <p className="mt-2 text-2xl font-bold text-[#542642]">
                            {cancellationRequests.length}
                        </p>
                    </div>

                    <div className="rounded-lg bg-yellow-50 p-4">
                        <p className="text-sm text-gray-500">Pending Requests</p>
                        <p className="mt-2 text-2xl font-bold text-yellow-700">
                            {pendingCancellationCount}
                        </p>
                    </div>
                </div>

                {loading ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                        Loading cancellation requests...
                    </p>
                ) : cancellationRequests.length > 0 ? (
                    <div className="space-y-4">
                        {cancellationRequests.map((request) => {
                            const id = request.id || request._id;
                            const isBusy = actionId === id;

                            return (
                                <div
                                    key={id}
                                    className="rounded-xl border border-gray-200 p-4 sm:p-5"
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <h3 className="font-bold text-gray-800">
                                                {request.fullName || "Name not provided"}
                                            </h3>
                                            <p className="mt-1 text-sm text-[#542642]">
                                                {request.eventTitle ||
                                                    "Event title not available"}
                                            </p>
                                        </div>

                                        <span
                                            className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                request.status
                                            )}`}
                                        >
                                            {request.status || "Pending"}
                                        </span>
                                    </div>

                                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                        <div>
                                            <p className="text-xs text-gray-500">Email</p>
                                            <p className="mt-1 break-all text-sm font-medium text-gray-700">
                                                {request.email || "Not provided"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">Phone</p>
                                            <p className="mt-1 text-sm font-medium text-gray-700">
                                                {request.phone || "Not provided"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Ticket Amount
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-[#542642]">
                                                {formatPrice(request.ticketPrice)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Payment Status
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-gray-700">
                                                {request.paymentStatus || "Not verified"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 rounded-lg bg-gray-50 p-4">
                                        <p className="text-xs font-semibold text-gray-600">
                                            Cancellation Reason
                                        </p>
                                        <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                                            {request.reason || "No reason provided."}
                                        </p>
                                    </div>

                                    <p className="mt-4 text-xs text-gray-400">
                                        Requested: {formatDateTime(request.requestedAt)}
                                    </p>

                                    {request.decisionAt && (
                                        <p className="mt-1 text-xs text-gray-400">
                                            Decision: {formatDateTime(request.decisionAt)}
                                        </p>
                                    )}

                                    {request.status === "Pending" && (
                                        <div className="mt-5 flex flex-wrap gap-3 border-t pt-4">
                                            <button
                                                type="button"
                                                disabled={Boolean(actionId)}
                                                onClick={() => {
                                                    const confirmed = window.confirm(
                                                        "Approve this cancellation request? The original registration will be marked as Cancelled."
                                                    );

                                                    if (confirmed) {
                                                        updateCancellationStatus(
                                                            id,
                                                            "Approved"
                                                        );
                                                    }
                                                }}
                                                className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                            >
                                                {isBusy
                                                    ? "Updating..."
                                                    : "Approve Request"}
                                            </button>

                                            <button
                                                type="button"
                                                disabled={Boolean(actionId)}
                                                onClick={() => {
                                                    const confirmed = window.confirm(
                                                        "Reject this cancellation request? The original registration will remain unchanged."
                                                    );

                                                    if (confirmed) {
                                                        updateCancellationStatus(
                                                            id,
                                                            "Rejected"
                                                        );
                                                    }
                                                }}
                                                className="rounded-lg border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                Reject Request
                                            </button>
                                        </div>
                                    )}

                                    {request.status === "Approved" && (
                                        <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                                            Cancellation approved. Registration has been cancelled.
                                        </p>
                                    )}

                                    {request.status === "Rejected" && (
                                        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                            This cancellation request was rejected.
                                            The original registration remains unchanged.
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-xl bg-gray-50 p-8 text-center">
                        <h3 className="font-semibold text-gray-700">
                            No Cancellation Requests Yet
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">
                            Member cancellation requests will appear here.
                        </p>
                    </div>
                )}
            </section>

            {/* MEMBER EVENT REQUESTS */}
            <section className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="mb-5">
                    <h2 className="text-lg font-bold text-[#542642]">
                        Member Event Requests
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Review event proposals submitted by members.
                    </p>
                </div>

                {loading ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                        Loading member proposals...
                    </p>
                ) : requests.length > 0 ? (
                    <div className="space-y-5">
                        {requests.map((request) => {
                            const id = request.id || request._id;
                            const isBusy = actionId === id;

                            return (
                                <div
                                    key={id}
                                    className="rounded-xl border border-gray-200 p-5"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-800">
                                                {request.title}
                                            </h3>

                                            <p className="mt-2 text-sm text-gray-500">
                                                {request.type} · {formatDate(request.date)} · {request.time}
                                            </p>

                                            <p className="mt-1 text-sm text-gray-500">
                                                Venue:{" "}
                                                {request.venue ||
                                                    request.location ||
                                                    "Not provided"}
                                            </p>

                                            <p className="mt-1 text-sm text-gray-500">
                                                Submitted by:{" "}
                                                {request.memberName || "Member"}
                                                {request.memberEmail
                                                    ? ` · ${request.memberEmail}`
                                                    : ""}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                request.status
                                            )}`}
                                        >
                                            {request.status || "Pending"}
                                        </span>
                                    </div>

                                    <div className="mt-5 rounded-lg bg-gray-50 p-4">
                                        <h4 className="mb-2 text-sm font-semibold text-gray-800">
                                            Event Description
                                        </h4>
                                        <p className="whitespace-pre-wrap text-sm text-gray-600">
                                            {request.description ||
                                                "No description provided."}
                                        </p>
                                    </div>

                                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                        <div className="rounded-lg border p-4">
                                            <p className="text-xs text-gray-500">
                                                Total Seats
                                            </p>
                                            <p className="mt-2 font-bold text-gray-800">
                                                {request.totalSeats ?? "Not provided"}
                                            </p>
                                        </div>

                                        <div className="rounded-lg border p-4">
                                            <p className="text-xs text-gray-500">
                                                Member Ticket Price
                                            </p>
                                            <p className="mt-2 font-bold text-[#542642]">
                                                {formatPrice(request.memberTicketPrice)}
                                            </p>
                                        </div>

                                        <div className="rounded-lg border p-4">
                                            <p className="text-xs text-gray-500">
                                                Non-Member Ticket Price
                                            </p>
                                            <p className="mt-2 font-bold text-[#542642]">
                                                {formatPrice(request.nonMemberTicketPrice)}
                                            </p>
                                        </div>

                                        <div className="rounded-lg border p-4">
                                            <p className="text-xs text-gray-500">
                                                Registration Deadline
                                            </p>
                                            <p className="mt-2 font-bold text-gray-800">
                                                {formatDate(request.registrationDeadline)}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="mt-4 text-xs text-gray-400">
                                        Submitted: {formatDateTime(request.submittedAt)}
                                    </p>

                                    {request.status === "Pending" && (
                                        <div className="mt-5 flex flex-wrap gap-3 border-t pt-4">
                                            <button
                                                type="button"
                                                disabled={Boolean(actionId)}
                                                onClick={() =>
                                                    updateRequestStatus(id, "Approved")
                                                }
                                                className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                            >
                                                {isBusy
                                                    ? "Updating..."
                                                    : "Approve Event"}
                                            </button>

                                            <button
                                                type="button"
                                                disabled={Boolean(actionId)}
                                                onClick={() => {
                                                    const confirmed = window.confirm(
                                                        "Are you sure you want to reject this event request?"
                                                    );

                                                    if (confirmed) {
                                                        updateRequestStatus(
                                                            id,
                                                            "Rejected"
                                                        );
                                                    }
                                                }}
                                                className="rounded-lg border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                Reject Event
                                            </button>
                                        </div>
                                    )}

                                    {request.status === "Approved" && (
                                        <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                                            This proposal has been approved and an event has been created.
                                        </p>
                                    )}

                                    {request.status === "Rejected" && (
                                        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                            This event proposal has been rejected.
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-xl bg-gray-50 p-8 text-center">
                        <h3 className="font-semibold text-gray-700">
                            No Event Requests
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">
                            Member submitted event proposals will appear here.
                        </p>
                    </div>
                )}
            </section>

            {/* ALL EVENTS */}
            <section className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="mb-5">
                    <h2 className="text-lg font-bold text-[#542642]">
                        All Events
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        View and manage events stored in the database.
                    </p>
                </div>

                <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search events..."
                        className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                    />

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="rounded-lg border px-4 py-3 text-sm outline-none"
                    >
                        <option value="All">All Events</option>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>

                {loading ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                        Loading events...
                    </p>
                ) : filteredEvents.length > 0 ? (
                    <div className="space-y-4">
                        {filteredEvents.map((event) => {
                            const id = getSafeEventId(event);
                            const eventRegistrationCount =
                                getEventRegistrations(event).length;

                            const isCancelled = event.status === "Cancelled";

                            return (
                                <div
                                    key={id}
                                    className="flex flex-col justify-between gap-4 rounded-xl border p-5 lg:flex-row lg:items-center"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="mb-2 flex flex-wrap items-center gap-2">
                                            <h3 className="font-bold text-gray-800">
                                                {event.title}
                                            </h3>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                    event.status
                                                )}`}
                                            >
                                                {event.status}
                                            </span>
                                        </div>

                                        <p className="text-sm text-gray-500">
                                            {event.type} · {formatDate(event.date)} · {event.time}
                                        </p>

                                        <p className="mt-1 text-sm text-gray-500">
                                            {event.location || event.venue} ·{" "}
                                            {eventRegistrationCount} registrations
                                        </p>

                                        <div className="mt-3 grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
                                            <p>
                                                Total Seats:{" "}
                                                <strong>
                                                    {event.totalSeats ?? "Not provided"}
                                                </strong>
                                            </p>

                                            <p>
                                                Member Price:{" "}
                                                <strong>
                                                    {formatPrice(event.memberTicketPrice)}
                                                </strong>
                                            </p>

                                            <p>
                                                Non-Member Price:{" "}
                                                <strong>
                                                    {formatPrice(event.nonMemberTicketPrice)}
                                                </strong>
                                            </p>

                                            <p>
                                                Registration Deadline:{" "}
                                                <strong>
                                                    {formatDate(event.registrationDeadline)}
                                                </strong>
                                            </p>
                                        </div>

                                        {isCancelled && (
                                            <div className="mt-3 rounded-lg bg-red-50 p-3">
                                                <p className="text-sm font-semibold text-red-700">
                                                    Event Cancelled
                                                </p>
                                                <p className="mt-1 text-xs text-red-600">
                                                    Reason:{" "}
                                                    {event.cancellationReason ||
                                                        "Not provided"}
                                                </p>
                                                <p className="mt-1 text-xs text-red-600">
                                                    Cancelled:{" "}
                                                    {formatDateTime(event.cancelledAt)}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openEditForm(event)}
                                            disabled={Boolean(actionId) || isCancelled}
                                            className="rounded-lg border border-[#542642] px-4 py-2 text-sm font-medium text-[#542642] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Edit
                                        </button>

                                        {!isCancelled && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openCancelEventModal(event)
                                                }
                                                disabled={Boolean(actionId)}
                                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                            >
                                                Cancel Event
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-xl bg-gray-50 px-5 py-10 text-center">
                        <h3 className="font-semibold text-gray-700">
                            No Events Found
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">
                            Create your first event using the Add New Event button.
                        </p>
                    </div>
                )}
            </section>

            {/* ADD / EDIT EVENT MODAL */}
            {showForm && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
                    onClick={closeForm}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="event-form-title"
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <div className="mb-6 flex items-start justify-between gap-4 border-b pb-5">
                            <div>
                                <h2
                                    id="event-form-title"
                                    className="text-xl font-bold text-[#542642]"
                                >
                                    {editingId ? "Edit Event" : "Create New Event"}
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Enter the event details below.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={isSaving}
                                aria-label="Close event form"
                                className="rounded-lg border px-3 py-2 text-lg font-semibold text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="grid gap-5 md:grid-cols-2"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Event Title
                                </label>
                                <input
                                    required
                                    type="text"
                                    maxLength={100}
                                    value={form.title}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            title: e.target.value,
                                        })
                                    }
                                    placeholder="Enter event title"
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Event Type
                                </label>
                                <select
                                    required
                                    value={form.type}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            type: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                >
                                    {eventTypes.map((type) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Event Date
                                </label>
                                <input
                                    required
                                    type="date"
                                    min={getTodayInIndia()}
                                    value={form.date}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            date: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Event Time
                                </label>
                                <input
                                    required
                                    type="time"
                                    value={form.time}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            time: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Location
                                </label>
                                <input
                                    required
                                    type="text"
                                    maxLength={150}
                                    value={form.location}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            location: e.target.value,
                                        })
                                    }
                                    placeholder="Enter venue or Online"
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Total Seats
                                </label>
                                <input
                                    required
                                    type="number"
                                    min="1"
                                    max="10000"
                                    step="1"
                                    value={form.totalSeats}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            totalSeats: e.target.value,
                                        })
                                    }
                                    placeholder="Enter total seats"
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Registration Deadline
                                </label>
                                <input
                                    required
                                    type="date"
                                    min={getTodayInIndia()}
                                    max={form.date || undefined}
                                    value={form.registrationDeadline}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            registrationDeadline: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Member Ticket Price (INR)
                                </label>
                                <input
                                    required
                                    type="number"
                                    min="0"
                                    max="1000000"
                                    step="1"
                                    value={form.memberTicketPrice}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            memberTicketPrice: e.target.value,
                                        })
                                    }
                                    placeholder="Enter member ticket price"
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Non-Member Ticket Price (INR)
                                </label>
                                <input
                                    required
                                    type="number"
                                    min="0"
                                    max="1000000"
                                    step="1"
                                    value={form.nonMemberTicketPrice}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            nonMemberTicketPrice: e.target.value,
                                        })
                                    }
                                    placeholder="Enter non-member ticket price"
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />
                            </div>

                            <div className="flex flex-wrap gap-3 border-t pt-5 md:col-span-2">
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="rounded-lg bg-[#542642] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#713653] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isSaving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Event"
                                            : "Create Event"}
                                </button>

                                <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={closeForm}
                                    className="rounded-lg border px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-60"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {/* CANCEL EVENT MODAL */}
            {cancelTarget && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-3 sm:p-5"
                    onClick={closeCancelEventModal}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cancel-event-title"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <div className="mb-5">
                            <h2
                                id="cancel-event-title"
                                className="text-xl font-bold text-red-700"
                            >
                                Cancel Event
                            </h2>

                            <p className="mt-2 text-sm text-gray-600">
                                You are cancelling:{" "}
                                <strong>{cancelTarget.title}</strong>
                            </p>
                        </div>

                        <div className="mb-5 rounded-lg border border-red-100 bg-red-50 p-4">
                            <p className="text-sm font-semibold text-red-800">
                                What will happen?
                            </p>

                            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-red-700">
                                <li>The event status will become Cancelled.</li>
                                <li>Existing registrations will be preserved in the database.</li>
                                <li>Existing tickets will become invalid for entry.</li>
                                <li>Waiting-list entries will be cancelled.</li>
                                <li>Cancellation emails will be sent to attendees.</li>
                                <li>Eligible paid attendees will appear for demo refund processing.</li>
                            </ul>
                        </div>

                        <form
                            onSubmit={submitEventCancellation}
                            className="space-y-4"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Cancellation Reason
                                </label>

                                <textarea
                                    required
                                    rows={4}
                                    maxLength={500}
                                    value={cancelReason}
                                    onChange={(e) =>
                                        setCancelReason(e.target.value)
                                    }
                                    placeholder="Explain why this event is being cancelled..."
                                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />

                                <p className="mt-1 text-right text-xs text-gray-400">
                                    {cancelReason.length}/500
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3 border-t pt-4">
                                <button
                                    type="submit"
                                    disabled={
                                        Boolean(actionId) ||
                                        !cancelReason.trim()
                                    }
                                    className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {actionId === "cancel-event"
                                        ? "Cancelling Event..."
                                        : "Confirm Event Cancellation"}
                                </button>

                                <button
                                    type="button"
                                    disabled={actionId === "cancel-event"}
                                    onClick={closeCancelEventModal}
                                    className="rounded-lg border px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Go Back
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            <p className="rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800">
                Note: Paid event registrations currently use demo payment.
                Demo refunds only update the database and send a confirmation
                email. They do not transfer real money. Free registrations do
                not require refunds.
            </p>
        </div>
    );
}

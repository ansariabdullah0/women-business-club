import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";
import { sendEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedTypes = [
    "Workshop",
    "Networking",
    "Meetup",
    "Webinar",
    "Conference",
];

const allowedOfferAudiences = [
    "members",
    "nonmembers",
    "everyone",
];

const disabledEventOffer = {
    enabled: false,
    discountPercent: 0,
    audience: "everyone",
    startsAt: null,
    expiresAt: null,
};

const pendingPaymentStatuses = [
    "",
    "not verified",
    "pending",
    "unpaid",
];

const successfulPaymentStatuses = [
    "paid",
    "captured",
    "success",
    "completed",
];

function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

function isValidTime(value) {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value || "");
}

function parseOfferDate(value) {
    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

function validateEventOffer(rawOffer) {
    if (
        !rawOffer ||
        typeof rawOffer !== "object" ||
        Array.isArray(rawOffer) ||
        rawOffer.enabled !== true
    ) {
        return {
            eventOffer: { ...disabledEventOffer },
        };
    }

    const discountPercent = Number(rawOffer.discountPercent);
    const audience = String(rawOffer.audience || "");
    const startsAt = parseOfferDate(rawOffer.startsAt);
    const expiresAt = parseOfferDate(rawOffer.expiresAt);

    if (
        !Number.isFinite(discountPercent) ||
        discountPercent <= 0 ||
        discountPercent > 100
    ) {
        return {
            error: "Event offer discount must be between 1 and 100 percent.",
        };
    }

    if (!allowedOfferAudiences.includes(audience)) {
        return {
            error: "Please select a valid event offer audience.",
        };
    }

    if (!startsAt || !expiresAt || expiresAt <= startsAt) {
        return {
            error: "Please select valid event offer start and expiry dates.",
        };
    }

    return {
        eventOffer: {
            enabled: true,
            discountPercent,
            audience,
            startsAt,
            expiresAt,
        },
    };
}

function getToday() {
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

function getEventStatus(date) {
    return date < getToday() ? "Completed" : "Upcoming";
}

function serializeDocument(document) {
    if (!document) return null;

    const { qrToken, ...safeDocument } = document;

    return {
        ...safeDocument,

        _id: document._id?.toString(),
        id: document._id?.toString(),

        memberId:
            document.memberId?.toString?.() ||
            document.memberId,

        eventId:
            document.eventId?.toString?.() ||
            document.eventId,

        eventRequestId:
            document.eventRequestId?.toString?.() ||
            document.eventRequestId,

        registrationId:
            document.registrationId?.toString?.() ||
            document.registrationId,
    };
}

async function getAdminDatabase() {
    const session = await getAuthenticatedSession();

    if (!session || session.role !== "admin") {
        return null;
    }

    const client = await clientPromise;

    const db = client.db(
        process.env.DB_NAME || "women_business_club"
    );

    return { db, session };
}

function getAdminIdentifier(session) {
    const identifier =
        session.id ||
        session.userId ||
        session.adminId ||
        session._id ||
        null;

    return identifier?.toString?.() || identifier || null;
}

function escapeHtml(value) {
    return String(value || "").replace(
        /[&<>"']/g,
        (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
        })[character]
    );
}

function getRegistrationAmount(registration) {
    const amount = Number(registration.ticketPrice ?? 0);

    return Number.isFinite(amount) && amount > 0
        ? amount
        : 0;
}

function isPaymentReceived(registration) {
    const paymentStatus = String(
        registration.paymentStatus || ""
    ).trim().toLowerCase();

    return successfulPaymentStatuses.includes(paymentStatus);
}

function isAlreadyRefunded(registration) {
    const status = String(
        registration.refundStatus || ""
    ).trim().toLowerCase();

    return [
        "refunded",
        "refunded (demo)",
        "completed",
    ].includes(status);
}

// Filter supporting both ObjectId and string eventId values.
// Older registrations without an eventId are matched by eventTitle.
function getEventRegistrationFilter(eventId, eventTitle) {
    const id = String(eventId || "");

    const conditions = [
        { eventId: new ObjectId(id) },
        { eventId: id },
    ];

    if (eventTitle) {
        conditions.push({
            eventTitle,
            $or: [
                { eventId: { $exists: false } },
                { eventId: null },
                { eventId: "" },
            ],
        });
    }

    return { $or: conditions };
}

function getEventIdFilter(eventId) {
    const id = String(eventId || "");

    return {
        $or: [
            { eventId: new ObjectId(id) },
            { eventId: id },
        ],
    };
}

async function syncEventRegistrationCounts(db, eventId) {
    const eventIdString =
        eventId?.toString?.() || String(eventId || "");

    if (!ObjectId.isValid(eventIdString)) {
        return false;
    }

    const eventObjectId = new ObjectId(eventIdString);

    const activeRegistrationCount = await db
        .collection("eventRegistrations")
        .countDocuments({
            $or: [
                { eventId: eventObjectId },
                { eventId: eventIdString },
            ],
            status: { $ne: "Cancelled" },
        });

    const result = await db.collection("events").updateOne(
        { _id: eventObjectId },
        {
            $set: {
                registeredSeats: activeRegistrationCount,
                registrations: activeRegistrationCount,
                updatedAt: new Date(),
            },
        }
    );

    return result.matchedCount > 0;
}

function validateEvent(body, fallbackEventOffer = undefined) {
    const title = String(body.title || "").trim();
    const date = String(body.date || "");
    const time = String(body.time || "");
    const location = String(body.location || "").trim();
    const type = String(body.type || "").trim();

    const totalSeats = Number(body.totalSeats);
    const memberTicketPrice = Number(body.memberTicketPrice);
    const nonMemberTicketPrice = Number(body.nonMemberTicketPrice);

    const registrationDeadline = String(
        body.registrationDeadline || ""
    );

    if (!title || title.length > 100) {
        return { error: "Please enter a valid event title." };
    }

    if (!isValidDate(date)) {
        return { error: "Please select a valid event date." };
    }

    if (!isValidTime(time)) {
        return { error: "Please enter a valid event time." };
    }

    if (!location || location.length > 150) {
        return { error: "Please enter a valid event location." };
    }

    if (!allowedTypes.includes(type)) {
        return { error: "Please select a valid event type." };
    }

    if (
        !Number.isInteger(totalSeats) ||
        totalSeats < 1 ||
        totalSeats > 10000
    ) {
        return { error: "Please enter a valid total seat count." };
    }

    if (
        !Number.isInteger(memberTicketPrice) ||
        memberTicketPrice < 0 ||
        memberTicketPrice > 1000000
    ) {
        return { error: "Please enter a valid member ticket price." };
    }

    if (
        !Number.isInteger(nonMemberTicketPrice) ||
        nonMemberTicketPrice < 0 ||
        nonMemberTicketPrice > 1000000
    ) {
        return { error: "Please enter a valid non-member ticket price." };
    }

    if (
        !isValidDate(registrationDeadline) ||
        registrationDeadline > date
    ) {
        return {
            error: "Registration deadline must be a valid date on or before the event date.",
        };
    }

    const offerValidation = validateEventOffer(
        body.eventOffer ?? fallbackEventOffer
    );

    if (offerValidation.error) {
        return { error: offerValidation.error };
    }

    return {
        event: {
            title,
            date,
            time,
            location,
            venue: location,
            type,
            totalSeats,
            memberTicketPrice,
            nonMemberTicketPrice,
            registrationDeadline,
            eventOffer: offerValidation.eventOffer,
        },
    };
}

// ============================================================
// EVENT CANCELLATION EMAIL
// ============================================================

async function sendEventCancellationEmail(
    db,
    registration,
    event,
    reason
) {
    const registrations = db.collection("eventRegistrations");

    const email = String(
        registration.email ||
        registration.memberEmail ||
        ""
    ).trim();

    if (!email) {
        await registrations.updateOne(
            { _id: registration._id },
            {
                $set: {
                    eventCancellationEmailStatus: "Failed",
                    eventCancellationEmailError:
                        "Attendee email address is missing.",
                    updatedAt: new Date(),
                },
            }
        );

        return { sent: false };
    }

    const lockId = new ObjectId().toString();

    const staleLockTime = new Date(
        Date.now() - 5 * 60 * 1000
    );

    const lockResult = await registrations.updateOne(
        {
            _id: registration._id,
            eventCancellationStatus: "Cancelled",
            eventCancellationEmailStatus: { $ne: "Sent" },

            $or: [
                { eventCancellationEmailLock: { $exists: false } },
                { eventCancellationEmailLock: null },
                { eventCancellationEmailLockAt: { $exists: false } },
                { eventCancellationEmailLockAt: { $lt: staleLockTime } },
            ],
        },
        {
            $set: {
                eventCancellationEmailStatus: "Sending",
                eventCancellationEmailLock: lockId,
                eventCancellationEmailLockAt: new Date(),
                updatedAt: new Date(),
            },
            $inc: {
                eventCancellationEmailAttempts: 1,
            },
        }
    );

    if (lockResult.modifiedCount === 0) {
        return { sent: false, skipped: true };
    }

    const attendeeName =
        registration.fullName ||
        registration.name ||
        "Attendee";

    const safeName = escapeHtml(attendeeName);
    const safeTitle = escapeHtml(event.title);
    const safeReason = escapeHtml(
        reason || "Event cancelled by the organizer."
    );

    const subject = `Event Cancelled: ${event.title}`;

    const html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#333;line-height:1.6;">
            <h2 style="color:#542642;">Event Cancellation Notice</h2>

            <p>Dear ${safeName},</p>

            <p>We regret to inform you that the following Women Business Club event has been cancelled.</p>

            <div style="background:#fff7f8;padding:16px;border-radius:8px;">
                <h3 style="margin-top:0;color:#542642;">${safeTitle}</h3>
                <p><strong>Date:</strong> ${escapeHtml(event.date || "Not available")}</p>
                <p><strong>Time:</strong> ${escapeHtml(event.time || "Not available")}</p>
                <p><strong>Location:</strong> ${escapeHtml(event.location || event.venue || "Not available")}</p>
                <p><strong>Reason:</strong> ${safeReason}</p>
            </div>

            <p>Eligible paid registrations will be reviewed for refund processing.</p>

            <p>Thank you for your understanding.</p>

            <p><strong>Women Business Club Team</strong></p>
        </div>
    `;

    const text = `
Dear ${attendeeName},

The Women Business Club event "${event.title}" has been cancelled.

Date: ${event.date || "Not available"}
Time: ${event.time || "Not available"}
Location: ${event.location || event.venue || "Not available"}

Reason: ${reason || "Event cancelled by the organizer."}

Eligible paid registrations will be reviewed for refund processing.

Women Business Club Team
    `;

    try {
        const result = await sendEmail({
            to: email,
            subject,
            html,
            text,
            idempotencyKey:
                `wbc-event-cancel-${event._id}-${registration._id}`,
        });

        await registrations.updateOne(
            {
                _id: registration._id,
                eventCancellationEmailLock: lockId,
            },
            {
                $set: {
                    eventCancellationEmailStatus: "Sent",
                    eventCancellationEmailId: result.emailId || null,
                    eventCancellationEmailSentAt: new Date(),
                    eventCancellationEmailError: null,
                    updatedAt: new Date(),
                },
                $unset: {
                    eventCancellationEmailLock: "",
                    eventCancellationEmailLockAt: "",
                },
            }
        );

        return { sent: true };

    } catch (error) {
        console.error("Event cancellation email error:", error);

        await registrations.updateOne(
            {
                _id: registration._id,
                eventCancellationEmailLock: lockId,
            },
            {
                $set: {
                    eventCancellationEmailStatus: "Failed",
                    eventCancellationEmailError:
                        String(error.message || "Email sending failed.").slice(0, 500),
                    updatedAt: new Date(),
                },
                $unset: {
                    eventCancellationEmailLock: "",
                    eventCancellationEmailLockAt: "",
                },
            }
        );

        return { sent: false };
    }
}

// ============================================================
// DEMO REFUND CONFIRMATION EMAIL
// ============================================================

async function sendDemoRefundEmail(db, registration) {
    const registrations = db.collection("eventRegistrations");

    const email = String(
        registration.email ||
        registration.memberEmail ||
        ""
    ).trim();

    if (!email) {
        await registrations.updateOne(
            { _id: registration._id },
            {
                $set: {
                    refundEmailStatus: "Failed",
                    refundEmailError: "Attendee email address is missing.",
                    updatedAt: new Date(),
                },
            }
        );

        return { sent: false };
    }

    const lockId = new ObjectId().toString();

    const staleLockTime = new Date(
        Date.now() - 5 * 60 * 1000
    );

    const lockResult = await registrations.updateOne(
        {
            _id: registration._id,
            refundStatus: "Refunded (Demo)",
            refundEmailStatus: { $ne: "Sent" },

            $or: [
                { refundEmailLock: { $exists: false } },
                { refundEmailLock: null },
                { refundEmailLockAt: { $exists: false } },
                { refundEmailLockAt: { $lt: staleLockTime } },
            ],
        },
        {
            $set: {
                refundEmailStatus: "Sending",
                refundEmailLock: lockId,
                refundEmailLockAt: new Date(),
                updatedAt: new Date(),
            },
            $inc: {
                refundEmailAttempts: 1,
            },
        }
    );

    if (lockResult.modifiedCount === 0) {
        return { sent: false, skipped: true };
    }

    const attendeeName =
        registration.fullName ||
        registration.name ||
        "Attendee";

    const amount = getRegistrationAmount(registration);

    const safeName = escapeHtml(attendeeName);
    const safeReference = escapeHtml(
        registration.demoRefundReference || "Not available"
    );

    const subject = "Demo Refund Recorded - Women Business Club";

    const html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#333;line-height:1.6;">
            <h2 style="color:#542642;">Demo Refund Record Updated</h2>

            <p>Dear ${safeName},</p>

            <p>Your event registration refund has been recorded in our demonstration system.</p>

            <div style="background:#fff7f8;padding:16px;border-radius:8px;">
                <p><strong>Amount:</strong> INR ${amount.toLocaleString("en-IN")}</p>
                <p><strong>Reference:</strong> ${safeReference}</p>
                <p><strong>Status:</strong> Refunded (Demo)</p>
            </div>

            <p><strong>Important:</strong> This is a demo refund record only. No actual money has been transferred to your bank account or payment method.</p>

            <p>Women Business Club Team</p>
        </div>
    `;

    const text = `
Dear ${attendeeName},

Your event registration refund has been recorded in our demonstration system.

Amount: INR ${amount}
Reference: ${registration.demoRefundReference || "Not available"}
Status: Refunded (Demo)

IMPORTANT: This is a demo refund record only. No actual money has been transferred to your bank account or payment method.

Women Business Club Team
    `;

    try {
        const result = await sendEmail({
            to: email,
            subject,
            html,
            text,
            idempotencyKey:
                `wbc-demo-refund-${registration._id}`,
        });

        await registrations.updateOne(
            {
                _id: registration._id,
                refundEmailLock: lockId,
            },
            {
                $set: {
                    refundEmailStatus: "Sent",
                    refundEmailId: result.emailId || null,
                    refundEmailSentAt: new Date(),
                    refundEmailError: null,
                    updatedAt: new Date(),
                },
                $unset: {
                    refundEmailLock: "",
                    refundEmailLockAt: "",
                },
            }
        );

        return { sent: true };

    } catch (error) {
        console.error("Demo refund email error:", error);

        await registrations.updateOne(
            {
                _id: registration._id,
                refundEmailLock: lockId,
            },
            {
                $set: {
                    refundEmailStatus: "Failed",
                    refundEmailError:
                        String(error.message || "Email sending failed.").slice(0, 500),
                    updatedAt: new Date(),
                },
                $unset: {
                    refundEmailLock: "",
                    refundEmailLockAt: "",
                },
            }
        );

        return { sent: false };
    }
}

// ============================================================
// GET: EVENTS, REGISTRATIONS, PROPOSALS, CANCELLATIONS, WAITLIST
// ============================================================

export async function GET() {
    try {
        const context = await getAdminDatabase();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        const { db } = context;

        const [
            events,
            requests,
            registrations,
            cancellationRequests,
            waitlist,
        ] = await Promise.all([
            db.collection("events")
                .find({})
                .sort({ createdAt: -1 })
                .limit(300)
                .toArray(),

            db.collection("eventRequests")
                .find({})
                .sort({ createdAt: -1 })
                .limit(300)
                .toArray(),

            db.collection("eventRegistrations")
                .find({})
                .sort({ createdAt: -1 })
                .limit(1000)
                .toArray(),

            db.collection("eventCancellationRequests")
                .find({})
                .sort({ createdAt: -1 })
                .limit(300)
                .toArray(),

            db.collection("eventWaitlist")
                .find({})
                .sort({ joinedAt: 1 })
                .limit(500)
                .toArray(),
        ]);

        const registrationCounts = new Map();

        for (const registration of registrations) {
            if (registration.status === "Cancelled") {
                continue;
            }

            const eventId =
                registration.eventId?.toString?.() ||
                registration.eventId;

            if (eventId) {
                const key = String(eventId);

                registrationCounts.set(
                    key,
                    (registrationCounts.get(key) || 0) + 1
                );
            }
        }

        const formattedEvents = events.map((event) => {
            const id = event._id.toString();

            return {
                ...serializeDocument(event),
                registrations: registrationCounts.get(id) || 0,

                eventOffer:
                    event.eventOffer || {
                        ...disabledEventOffer,
                    },
            };
        });

        return NextResponse.json({
            success: true,

            events: formattedEvents,
            requests: requests.map(serializeDocument),
            registrations: registrations.map(serializeDocument),

            cancellationRequests:
                cancellationRequests.map(serializeDocument),

            waitlist: waitlist.map(serializeDocument),
        });

    } catch (error) {
        console.error("Admin events GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load admin event data.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// POST: CREATE EVENT
// ============================================================

export async function POST(request) {
    try {
        const context = await getAdminDatabase();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        const { db } = context;
        const body = await request.json();

        const validation = validateEvent(body);

        if (validation.error) {
            return NextResponse.json(
                {
                    success: false,
                    message: validation.error,
                },
                { status: 400 }
            );
        }

        const now = new Date();

        const newEvent = {
            ...validation.event,

            status: getEventStatus(validation.event.date),

            registrations: 0,
            registeredSeats: 0,

            createdAt: now,
            updatedAt: now,
        };

        const result = await db.collection("events").insertOne(newEvent);

        return NextResponse.json(
            {
                success: true,
                message: "Event created successfully.",
                event: serializeDocument({
                    ...newEvent,
                    _id: result.insertedId,
                }),
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Admin event POST error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to create event.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// PUT: UPDATE EVENT
// ============================================================

export async function PUT(request) {
    try {
        const context = await getAdminDatabase();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        const { db } = context;
        const body = await request.json();

        const id = String(body.id || "");

        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid event ID.",
                },
                { status: 400 }
            );
        }

        const eventObjectId = new ObjectId(id);

        const existingEvent = await db.collection("events").findOne({
            _id: eventObjectId,
        });

        if (!existingEvent) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event not found.",
                },
                { status: 404 }
            );
        }

        if (existingEvent.status === "Cancelled") {
            return NextResponse.json(
                {
                    success: false,
                    message: "A cancelled event cannot be edited.",
                },
                { status: 409 }
            );
        }

        const validation = validateEvent(
            body,
            existingEvent.eventOffer
        );

        if (validation.error) {
            return NextResponse.json(
                {
                    success: false,
                    message: validation.error,
                },
                { status: 400 }
            );
        }

        const activeRegistrationCount = await db
            .collection("eventRegistrations")
            .countDocuments({
                $or: [
                    { eventId: eventObjectId },
                    { eventId: id },
                ],
                status: { $ne: "Cancelled" },
            });

        if (
            validation.event.totalSeats < activeRegistrationCount
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: `This event already has ${activeRegistrationCount} active registrations. Total seats cannot be lower than this number.`,
                },
                { status: 400 }
            );
        }

        const now = new Date();

        const result = await db.collection("events").updateOne(
            {
                _id: eventObjectId,
                status: { $ne: "Cancelled" },
            },
            {
                $set: {
                    ...validation.event,
                    status: getEventStatus(validation.event.date),
                    registrations: activeRegistrationCount,
                    registeredSeats: activeRegistrationCount,
                    updatedAt: now,
                },
            }
        );

        if (result.matchedCount === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event not found or already cancelled.",
                },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Event updated successfully.",
        });

    } catch (error) {
        console.error("Admin event PUT error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to update event.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// PATCH: ADMIN ACTIONS
// ============================================================

export async function PATCH(request) {
    try {
        const context = await getAdminDatabase();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        const { db, session } = context;
        const body = await request.json();

        // =====================================================
        // CANCEL ENTIRE EVENT
        // =====================================================

        if (body.action === "cancelEvent") {
            const eventId = String(body.eventId || "");
            const reason = String(body.reason || "").trim();

            if (!ObjectId.isValid(eventId)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid event ID.",
                    },
                    { status: 400 }
                );
            }

            const eventObjectId = new ObjectId(eventId);

            const events = db.collection("events");
            const registrations = db.collection("eventRegistrations");

            const event = await events.findOne({
                _id: eventObjectId,
            });

            if (!event) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Event not found.",
                    },
                    { status: 404 }
                );
            }

            if (
                event.status !== "Cancelled" &&
                (!reason || reason.length > 500)
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please provide a cancellation reason (maximum 500 characters).",
                    },
                    { status: 400 }
                );
            }

            // The first cancellation reason remains the official reason.
            // Re-running this action can finish records if a previous request
            // was interrupted while processing registrations.
            const cancellationReason =
                event.cancellationReason || reason;

            const now = new Date();

            if (event.status !== "Cancelled") {
                await events.updateOne(
                    {
                        _id: eventObjectId,
                        status: { $ne: "Cancelled" },
                    },
                    {
                        $set: {
                            status: "Cancelled",
                            cancellationReason,
                            cancelledAt: now,
                            cancelledBy: getAdminIdentifier(session),
                            updatedAt: now,
                        },
                    }
                );
            }

            const updatedEvent = await events.findOne({
                _id: eventObjectId,
            });

            const eventRegistrations = await registrations
                .find(
                    getEventRegistrationFilter(
                        eventId,
                        event.title
                    )
                )
                .toArray();

            let cancelledCount = 0;
            let cancellationEmailsSent = 0;
            let cancellationEmailsFailed = 0;

            for (const registration of eventRegistrations) {
                const amount = getRegistrationAmount(registration);
                const paid = amount > 0 && isPaymentReceived(registration);

                let refundStatus = registration.refundStatus;

                if (paid && !isAlreadyRefunded(registration)) {
                    refundStatus = "Pending Demo Refund";
                } else if (!paid && amount <= 0) {
                    refundStatus = "No Refund Required";
                } else if (!paid && !isAlreadyRefunded(registration)) {
                    refundStatus = "Not Applicable / Payment Not Verified";
                }

                await registrations.updateOne(
                    {
                        _id: registration._id,
                    },
                    {
                        $set: {
                            eventCancellationStatus: "Cancelled",
                            eventCancellationReason: cancellationReason,
                            eventCancelledAt:
                                registration.eventCancelledAt || now,
                            eventCancellationPreviousStatus:
                                registration.eventCancellationPreviousStatus ||
                                registration.status ||
                                null,

                            status: "Cancelled",

                            refundStatus,

                            eventCancellationEmailStatus:
                                registration.eventCancellationEmailStatus === "Sent"
                                    ? "Sent"
                                    : "Pending",

                            ticketInvalidatedAt:
                                registration.ticketInvalidatedAt || now,

                            ticketInvalidationReason:
                                "Event cancelled by admin",

                            updatedAt: now,
                        },
                    }
                );

                cancelledCount++;

                const updatedRegistration = await registrations.findOne({
                    _id: registration._id,
                });

                if (
                    updatedRegistration.eventCancellationEmailStatus !== "Sent"
                ) {
                    const emailResult = await sendEventCancellationEmail(
                        db,
                        updatedRegistration,
                        updatedEvent,
                        cancellationReason
                    );

                    if (emailResult.sent) {
                        cancellationEmailsSent++;
                    } else {
                        cancellationEmailsFailed++;
                    }
                }
            }

            // Cancel all outstanding waiting-list entries.
            await db.collection("eventWaitlist").updateMany(
                {
                    ...getEventIdFilter(eventId),
                    status: { $in: ["Waiting", "Invited"] },
                },
                {
                    $set: {
                        status: "Cancelled",
                        cancellationReason,
                        cancelledAt: now,
                        updatedAt: now,
                    },
                }
            );

            await syncEventRegistrationCounts(db, eventObjectId);

            return NextResponse.json({
                success: true,

                message:
                    "Event cancelled. Attendee records and ticket history have been preserved.",

                cancelledCount,
                cancellationEmailsSent,
                cancellationEmailsFailed,
            });
        }

        // =====================================================
        // RECORD DEMO REFUND
        // =====================================================

        if (body.action === "refundDemo") {
            const registrationId = String(
                body.registrationId || body.id || ""
            );

            if (!ObjectId.isValid(registrationId)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid registration ID.",
                    },
                    { status: 400 }
                );
            }

            const registrations = db.collection("eventRegistrations");
            const registrationObjectId = new ObjectId(registrationId);

            const registration = await registrations.findOne({
                _id: registrationObjectId,
            });

            if (!registration) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Registration not found.",
                    },
                    { status: 404 }
                );
            }

            if (registration.eventCancellationStatus !== "Cancelled") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This registration is not part of a cancelled event.",
                    },
                    { status: 409 }
                );
            }

            const amount = getRegistrationAmount(registration);

            if (amount <= 0 || !isPaymentReceived(registration)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This registration is not eligible for a paid demo refund.",
                    },
                    { status: 400 }
                );
            }

            if (registration.refundStatus !== "Pending Demo Refund") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This registration is not waiting for a demo refund, or it has already been processed.",
                    },
                    { status: 409 }
                );
            }

            const now = new Date();

            const demoRefundReference =
                `WBC-DEMO-${registrationObjectId.toString().toUpperCase()}`;

            const refundResult = await registrations.updateOne(
                {
                    _id: registrationObjectId,
                    eventCancellationStatus: "Cancelled",
                    refundStatus: "Pending Demo Refund",
                },
                {
                    $set: {
                        refundStatus: "Refunded (Demo)",
                        refundMode: "Demo Only - No Money Transferred",
                        demoRefundReference,
                        demoRefundedAt: now,
                        demoRefundedBy: getAdminIdentifier(session),

                        refundEmailStatus: "Pending",
                        refundEmailError: null,

                        updatedAt: now,
                    },
                }
            );

            if (refundResult.modifiedCount === 0) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This demo refund was already processed. Refresh and check the latest status.",
                    },
                    { status: 409 }
                );
            }

            const updatedRegistration = await registrations.findOne({
                _id: registrationObjectId,
            });

            const emailResult = await sendDemoRefundEmail(
                db,
                updatedRegistration
            );

            return NextResponse.json({
                success: true,

                message: emailResult.sent
                    ? "Demo refund recorded and confirmation email sent. No actual money was transferred."
                    : "Demo refund recorded, but the confirmation email failed. You can retry the email.",

                registration: serializeDocument(updatedRegistration),

                refundEmailStatus: emailResult.sent
                    ? "Sent"
                    : "Failed",
            });
        }

        // =====================================================
        // RETRY EVENT CANCELLATION EMAIL
        // =====================================================

        if (body.action === "retryCancellationEmail") {
            const registrationId = String(
                body.registrationId || body.id || ""
            );

            if (!ObjectId.isValid(registrationId)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid registration ID.",
                    },
                    { status: 400 }
                );
            }

            const registration = await db
                .collection("eventRegistrations")
                .findOne({
                    _id: new ObjectId(registrationId),
                    eventCancellationStatus: "Cancelled",
                });

            if (!registration) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Cancelled event registration not found.",
                    },
                    { status: 404 }
                );
            }

            const eventId = String(
                registration.eventId?.toString?.() ||
                registration.eventId ||
                ""
            );

            let event = null;

            if (ObjectId.isValid(eventId)) {
                event = await db.collection("events").findOne({
                    _id: new ObjectId(eventId),
                });
            }

            if (!event && registration.eventTitle) {
                event = await db.collection("events").findOne({
                    title: registration.eventTitle,
                });
            }

            if (!event) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Related event not found.",
                    },
                    { status: 404 }
                );
            }

            const result = await sendEventCancellationEmail(
                db,
                registration,
                event,
                registration.eventCancellationReason
            );

            return NextResponse.json(
                {
                    success: result.sent,
                    message: result.sent
                        ? "Cancellation email sent successfully."
                        : "Cancellation email could not be sent. Check the saved email error and try again.",
                },
                { status: result.sent ? 200 : 502 }
            );
        }

        // =====================================================
        // RETRY DEMO REFUND EMAIL
        // =====================================================

        if (body.action === "retryRefundEmail") {
            const registrationId = String(
                body.registrationId || body.id || ""
            );

            if (!ObjectId.isValid(registrationId)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid registration ID.",
                    },
                    { status: 400 }
                );
            }

            const registration = await db
                .collection("eventRegistrations")
                .findOne({
                    _id: new ObjectId(registrationId),
                    refundStatus: "Refunded (Demo)",
                });

            if (!registration) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Demo refund record not found.",
                    },
                    { status: 404 }
                );
            }

            const result = await sendDemoRefundEmail(
                db,
                registration
            );

            return NextResponse.json(
                {
                    success: result.sent,
                    message: result.sent
                        ? "Demo refund confirmation email sent successfully."
                        : "Refund email could not be sent. Check the saved email error and try again.",
                },
                { status: result.sent ? 200 : 502 }
            );
        }

        // =====================================================
        // WAITING LIST: INVITE NEXT PERSON
        // =====================================================

        if (body.action === "inviteNext") {
            const eventId = String(body.eventId || "");

            if (!ObjectId.isValid(eventId)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid event ID.",
                    },
                    { status: 400 }
                );
            }

            const eventObjectId = new ObjectId(eventId);

            const event = await db.collection("events").findOne({
                _id: eventObjectId,
            });

            if (!event) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Event not found.",
                    },
                    { status: 404 }
                );
            }

            if (
                event.status !== "Upcoming" ||
                String(event.date || "") < getToday()
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Waiting list invitations are not available for this event.",
                    },
                    { status: 409 }
                );
            }

            const totalSeats = Number(event.totalSeats);

            if (!Number.isInteger(totalSeats) || totalSeats < 1) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Event seat information is invalid.",
                    },
                    { status: 400 }
                );
            }

            const lockId = new ObjectId().toString();
            const now = new Date();

            const staleLockTime = new Date(
                Date.now() - 5 * 60 * 1000
            );

            const lockResult = await db.collection("events").updateOne(
                {
                    _id: eventObjectId,
                    status: "Upcoming",

                    $or: [
                        { waitlistInviteLock: { $exists: false } },
                        { waitlistInviteLock: null },
                        { waitlistInviteLockAt: { $exists: false } },
                        { waitlistInviteLockAt: { $lt: staleLockTime } },
                    ],
                },
                {
                    $set: {
                        waitlistInviteLock: lockId,
                        waitlistInviteLockAt: now,
                    },
                }
            );

            if (lockResult.modifiedCount === 0) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Another waiting list invitation is being processed. Please refresh and try again.",
                    },
                    { status: 409 }
                );
            }

            try {
                const eventIdFilter = getEventIdFilter(eventId);

                const activeRegistrations = await db
                    .collection("eventRegistrations")
                    .countDocuments({
                        ...eventIdFilter,
                        status: { $ne: "Cancelled" },
                    });

                const outstandingInvitations = await db
                    .collection("eventWaitlist")
                    .countDocuments({
                        ...eventIdFilter,
                        status: "Invited",
                    });

                if (
                    activeRegistrations + outstandingInvitations >= totalSeats
                ) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: "There are no available seats to invite another waiting list member.",
                        },
                        { status: 409 }
                    );
                }

                const invitedBy = getAdminIdentifier(session);

                const inviteResult = await db
                    .collection("eventWaitlist")
                    .findOneAndUpdate(
                        {
                            $and: [
                                eventIdFilter,
                                { status: "Waiting" },
                            ],
                        },
                        {
                            $set: {
                                status: "Invited",
                                invitedAt: now,
                                invitedBy,
                                updatedAt: now,
                            },
                        },
                        {
                            sort: {
                                joinedAt: 1,
                                createdAt: 1,
                                _id: 1,
                            },
                            returnDocument: "after",
                        }
                    );

                const invitedAttendee =
                    inviteResult?.value ?? inviteResult;

                if (!invitedAttendee) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: "There are no members waiting in this event queue.",
                        },
                        { status: 404 }
                    );
                }

                return NextResponse.json({
                    success: true,
                    message: "The next waiting list member has been invited.",
                    attendee: serializeDocument(invitedAttendee),
                });

            } finally {
                await db.collection("events").updateOne(
                    {
                        _id: eventObjectId,
                        waitlistInviteLock: lockId,
                    },
                    {
                        $unset: {
                            waitlistInviteLock: "",
                            waitlistInviteLockAt: "",
                        },
                    }
                );
            }
        }

        // =====================================================
        // MANUAL PAYMENT VERIFICATION AND TICKET ISSUING
        // =====================================================

        if (body.action === "verifyPayment") {
            const registrationId = String(
                body.registrationId || body.id || ""
            );

            if (!ObjectId.isValid(registrationId)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid registration ID.",
                    },
                    { status: 400 }
                );
            }

            if (body.confirmPayment !== true) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Admin payment verification confirmation is required.",
                    },
                    { status: 400 }
                );
            }

            const registrationObjectId = new ObjectId(registrationId);
            const registrations = db.collection("eventRegistrations");

            const registration = await registrations.findOne({
                _id: registrationObjectId,
            });

            if (!registration) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Event registration not found.",
                    },
                    { status: 404 }
                );
            }

            if (registration.status !== "Registration Requested") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Only pending registrations can be payment verified.",
                    },
                    { status: 409 }
                );
            }

            const ticketPrice = Number(registration.ticketPrice);

            if (!Number.isFinite(ticketPrice) || ticketPrice <= 0) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Manual payment verification is only required for paid tickets.",
                    },
                    { status: 400 }
                );
            }

            if (
                ["Pending", "Approved"].includes(
                    registration.cancellationRequestStatus
                )
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This booking has an active cancellation request and cannot be confirmed.",
                    },
                    { status: 409 }
                );
            }

            if (
                registration.eventCancellationStatus === "Cancelled"
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This event has been cancelled. Payment cannot be verified.",
                    },
                    { status: 409 }
                );
            }

            const currentPaymentStatus = String(
                registration.paymentStatus || ""
            ).trim().toLowerCase();

            if (!pendingPaymentStatuses.includes(currentPaymentStatus)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This registration is not waiting for payment verification.",
                    },
                    { status: 409 }
                );
            }

            if (
                registration.ticketIssued === true ||
                Boolean(registration.ticketId)
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "A ticket has already been issued for this registration.",
                    },
                    { status: 409 }
                );
            }

            const ticketId =
                `WBC-${registrationObjectId.toString().toUpperCase()}`;

            const now = new Date();
            const verifiedBy = getAdminIdentifier(session);

            const updateResult = await registrations.updateOne(
                {
                    _id: registrationObjectId,
                    status: "Registration Requested",
                    paymentStatus: registration.paymentStatus,
                    ticketIssued: { $ne: true },

                    $and: [
                        {
                            $or: [
                                { ticketId: { $exists: false } },
                                { ticketId: null },
                                { ticketId: "" },
                            ],
                        },
                        {
                            cancellationRequestStatus: {
                                $nin: ["Pending", "Approved"],
                            },
                        },
                    ],
                },
                {
                    $set: {
                        status: "Confirmed",
                        paymentStatus: "Paid",

                        ticketIssued: true,
                        ticketId,
                        ticketIssuedAt: now,

                        paymentVerifiedAt: now,
                        paymentVerifiedBy: verifiedBy,
                        paymentVerificationMethod:
                            "Manual Admin Verification",

                        updatedAt: now,
                    },
                }
            );

            if (updateResult.modifiedCount === 0) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This registration was already updated. Refresh the page and check its latest status.",
                    },
                    { status: 409 }
                );
            }

            const updatedRegistration = await registrations.findOne({
                _id: registrationObjectId,
            });

            return NextResponse.json({
                success: true,
                message: "Payment verified and event ticket issued successfully.",
                registration: serializeDocument(updatedRegistration),
            });
        }

        // =====================================================
        // MEMBER EVENT PROPOSAL
        // =====================================================

        if (body.action === "proposal") {
            const id = String(body.id || "");
            const status = String(body.status || "");

            if (!ObjectId.isValid(id)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid request ID.",
                    },
                    { status: 400 }
                );
            }

            if (!["Approved", "Rejected"].includes(status)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid status.",
                    },
                    { status: 400 }
                );
            }

            const objectId = new ObjectId(id);
            const now = new Date();

            const proposal = await db.collection("eventRequests").findOne({
                _id: objectId,
                status: "Pending",
            });

            if (!proposal) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Pending event proposal not found.",
                    },
                    { status: 404 }
                );
            }

            const offerValidation = validateEventOffer(
                proposal.eventOffer
            );

            if (offerValidation.error) {
                return NextResponse.json(
                    {
                        success: false,
                        message: offerValidation.error,
                    },
                    { status: 400 }
                );
            }

            let createdEventId = null;

            if (status === "Approved") {
                const existingEvent = await db.collection("events").findOne({
                    eventRequestId: objectId,
                });

                if (!existingEvent) {
                    const newEvent = {
                        eventRequestId: objectId,
                        memberId: proposal.memberId || null,

                        title: proposal.title,
                        date: proposal.date,
                        time: proposal.time,
                        location: proposal.venue,
                        venue: proposal.venue,
                        type: proposal.type,

                        description: proposal.description || "",

                        totalSeats: Number(proposal.totalSeats),
                        registeredSeats: 0,
                        registrations: 0,

                        memberTicketPrice: Number(
                            proposal.memberTicketPrice
                        ),

                        nonMemberTicketPrice: Number(
                            proposal.nonMemberTicketPrice
                        ),

                        registrationDeadline:
                            proposal.registrationDeadline,

                        eventOffer: offerValidation.eventOffer,

                        status: getEventStatus(proposal.date),

                        createdAt: now,
                        updatedAt: now,
                    };

                    const insertResult = await db
                        .collection("events")
                        .insertOne(newEvent);

                    createdEventId = insertResult.insertedId;
                }
            }

            const updateResult = await db
                .collection("eventRequests")
                .updateOne(
                    {
                        _id: objectId,
                        status: "Pending",
                    },
                    {
                        $set: {
                            status,
                            decisionAt: now,
                            updatedAt: now,

                            ...(createdEventId
                                ? { eventId: createdEventId }
                                : {}),
                        },
                    }
                );

            if (updateResult.matchedCount === 0) {
                if (createdEventId) {
                    await db.collection("events").deleteOne({
                        _id: createdEventId,
                    });
                }

                return NextResponse.json(
                    {
                        success: false,
                        message: "This proposal has already been reviewed.",
                    },
                    { status: 409 }
                );
            }

            return NextResponse.json({
                success: true,
                message:
                    status === "Approved"
                        ? "Event proposal approved and published."
                        : "Event proposal rejected.",
            });
        }

        // =====================================================
        // MEMBER CANCELLATION REQUEST
        // =====================================================

        if (body.action === "cancellation") {
            const id = String(body.id || "");
            const status = String(body.status || "");

            if (!ObjectId.isValid(id)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid cancellation request ID.",
                    },
                    { status: 400 }
                );
            }

            if (!["Approved", "Rejected"].includes(status)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid cancellation decision.",
                    },
                    { status: 400 }
                );
            }

            const objectId = new ObjectId(id);
            const cancellations = db.collection(
                "eventCancellationRequests"
            );

            const registrations = db.collection(
                "eventRegistrations"
            );

            const cancellation = await cancellations.findOne({
                _id: objectId,
                status: "Pending",
            });

            if (!cancellation) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Pending cancellation request not found or already reviewed.",
                    },
                    { status: 404 }
                );
            }

            const registrationId = String(
                cancellation.registrationId || ""
            );

            const memberId = String(
                cancellation.memberId || ""
            );

            if (
                !ObjectId.isValid(registrationId) ||
                !ObjectId.isValid(memberId)
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Related booking information is invalid.",
                    },
                    { status: 400 }
                );
            }

            const registrationObjectId = new ObjectId(registrationId);
            const memberObjectId = new ObjectId(memberId);

            const originalRegistration = await registrations.findOne({
                _id: registrationObjectId,
                memberId: memberObjectId,
            });

            if (!originalRegistration) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Related event registration was not found.",
                    },
                    { status: 404 }
                );
            }

            if (
                originalRegistration.eventCancellationStatus === "Cancelled"
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "The entire event has already been cancelled.",
                    },
                    { status: 409 }
                );
            }

            const lockId = new ObjectId().toString();

            const staleLockTime = new Date(
                Date.now() - 5 * 60 * 1000
            );

            const lockResult = await cancellations.updateOne(
                {
                    _id: objectId,
                    status: "Pending",

                    $or: [
                        { decisionLock: { $exists: false } },
                        { decisionLock: null },
                        { decisionLockAt: { $exists: false } },
                        { decisionLockAt: { $lt: staleLockTime } },
                    ],
                },
                {
                    $set: {
                        decisionLock: lockId,
                        decisionLockAt: new Date(),
                    },
                }
            );

            if (lockResult.modifiedCount === 0) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This cancellation request is already being processed. Please refresh.",
                    },
                    { status: 409 }
                );
            }

            const now = new Date();

            try {
                const registrationUpdate = {
                    cancellationRequestStatus: status,
                    cancellationDecisionAt: now,
                    updatedAt: now,
                };

                if (status === "Approved") {
                    registrationUpdate.status = "Cancelled";
                    registrationUpdate.cancelledAt = now;

                    registrationUpdate.refundStatus =
                        getRegistrationAmount(originalRegistration) > 0 &&
                            isPaymentReceived(originalRegistration)
                            ? "Pending Gateway Processing"
                            : "Not Applicable / Payment Not Verified";
                }

                const registrationResult = await registrations.updateOne(
                    {
                        _id: registrationObjectId,
                        memberId: memberObjectId,
                        status: { $ne: "Cancelled" },

                        $or: [
                            { cancellationRequestStatus: "Pending" },
                            { cancellationRequestStatus: null },
                            {
                                cancellationRequestStatus: {
                                    $exists: false,
                                },
                            },
                        ],
                    },
                    {
                        $set: registrationUpdate,
                    }
                );

                if (registrationResult.modifiedCount === 0) {
                    await cancellations.updateOne(
                        {
                            _id: objectId,
                            status: "Pending",
                            decisionLock: lockId,
                        },
                        {
                            $unset: {
                                decisionLock: "",
                                decisionLockAt: "",
                            },
                        }
                    );

                    return NextResponse.json(
                        {
                            success: false,
                            message: "Registration was already updated or is no longer eligible for cancellation.",
                        },
                        { status: 409 }
                    );
                }

                const cancellationResult = await cancellations.updateOne(
                    {
                        _id: objectId,
                        status: "Pending",
                        decisionLock: lockId,
                    },
                    {
                        $set: {
                            status,
                            decisionAt: now,
                            updatedAt: now,
                        },
                        $unset: {
                            decisionLock: "",
                            decisionLockAt: "",
                        },
                    }
                );

                if (cancellationResult.modifiedCount === 0) {
                    const restoreSet = {};
                    const restoreUnset = {};

                    const fieldsToRestore = [
                        "status",
                        "cancellationRequestStatus",
                        "cancellationDecisionAt",
                        "cancelledAt",
                        "refundStatus",
                        "updatedAt",
                    ];

                    for (const field of fieldsToRestore) {
                        if (
                            Object.prototype.hasOwnProperty.call(
                                originalRegistration,
                                field
                            )
                        ) {
                            restoreSet[field] =
                                originalRegistration[field];
                        } else {
                            restoreUnset[field] = "";
                        }
                    }

                    const restoreUpdate = {};

                    if (Object.keys(restoreSet).length) {
                        restoreUpdate.$set = restoreSet;
                    }

                    if (Object.keys(restoreUnset).length) {
                        restoreUpdate.$unset = restoreUnset;
                    }

                    await registrations.updateOne(
                        {
                            _id: registrationObjectId,
                            memberId: memberObjectId,
                            cancellationRequestStatus: status,
                            cancellationDecisionAt: now,
                        },
                        restoreUpdate
                    );

                    return NextResponse.json(
                        {
                            success: false,
                            message: "Cancellation request could not be finalized. Please refresh and check the booking.",
                        },
                        { status: 409 }
                    );
                }

                if (status === "Approved") {
                    await syncEventRegistrationCounts(
                        db,
                        originalRegistration.eventId
                    );
                }

                return NextResponse.json({
                    success: true,
                    message:
                        status === "Approved"
                            ? "Cancellation approved. Registration marked as cancelled and event seat count updated."
                            : "Cancellation rejected. Original registration and ticket remain active.",
                });

            } catch (error) {
                console.error("Cancellation processing error:", error);

                await cancellations.updateOne(
                    {
                        _id: objectId,
                        status: "Pending",
                        decisionLock: lockId,
                    },
                    {
                        $unset: {
                            decisionLock: "",
                            decisionLockAt: "",
                        },
                    }
                );

                throw error;
            }
        }

        return NextResponse.json(
            {
                success: false,
                message: "Invalid admin action.",
            },
            { status: 400 }
        );

    } catch (error) {
        console.error("Admin events PATCH error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to process admin action.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// DELETE: PERMANENT DELETE ONLY WHEN NO REGISTRATION EXISTS
// ============================================================

export async function DELETE(request) {
    try {
        const context = await getAdminDatabase();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        const { db } = context;

        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id || !ObjectId.isValid(id)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid event ID.",
                },
                { status: 400 }
            );
        }

        const event = await db.collection("events").findOne({
            _id: new ObjectId(id),
        });

        if (!event) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event not found.",
                },
                { status: 404 }
            );
        }

        const existingRegistration = await db
            .collection("eventRegistrations")
            .findOne(
                getEventRegistrationFilter(
                    event._id.toString(),
                    event.title
                )
            );

        if (existingRegistration) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "This event has registration history and cannot be permanently deleted. Use Cancel Event instead.",
                },
                { status: 409 }
            );
        }

        await db.collection("events").deleteOne({
            _id: event._id,
        });

        return NextResponse.json({
            success: true,
            message: "Event deleted successfully.",
        });

    } catch (error) {
        console.error("Admin event DELETE error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to delete event.",
            },
            { status: 500 }
        );
    }
}
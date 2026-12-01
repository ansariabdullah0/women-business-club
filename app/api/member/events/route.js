
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedEventTypes = [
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

function getTodayInIndia() {
    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find(
        (part) => part.type === "year"
    ).value;

    const month = parts.find(
        (part) => part.type === "month"
    ).value;

    const day = parts.find(
        (part) => part.type === "day"
    ).value;

    return `${year}-${month}-${day}`;
}

// Parse offer date safely
function parseOfferDate(value) {
    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? null
        : date;
}

// Validate member-proposed event offer
function validateEventOffer(rawOffer) {
    // Old proposal forms or disabled offers
    // remain compatible.
    if (
        rawOffer === undefined ||
        rawOffer === null
    ) {
        return {
            eventOffer: {
                ...disabledEventOffer,
            },
        };
    }

    if (
        typeof rawOffer !== "object" ||
        Array.isArray(rawOffer)
    ) {
        return {
            error: "Invalid event offer details.",
        };
    }

    if (rawOffer.enabled !== true) {
        return {
            eventOffer: {
                ...disabledEventOffer,
            },
        };
    }

    const discountPercent = Number(
        rawOffer.discountPercent
    );

    const audience = String(
        rawOffer.audience || ""
    );

    const startsAt = parseOfferDate(
        rawOffer.startsAt
    );

    const expiresAt = parseOfferDate(
        rawOffer.expiresAt
    );

    // Validate discount percentage
    if (
        !Number.isFinite(discountPercent) ||
        discountPercent <= 0 ||
        discountPercent > 100
    ) {
        return {
            error: "Event offer discount must be between 1 and 100 percent.",
        };
    }

    // Validate audience
    if (!allowedOfferAudiences.includes(audience)) {
        return {
            error: "Please select a valid event offer audience.",
        };
    }

    // Validate offer validity
    if (
        !startsAt ||
        !expiresAt ||
        expiresAt <= startsAt
    ) {
        return {
            error: "Please select valid event offer start and expiry dates.",
        };
    }

    if (expiresAt <= new Date()) {
        return {
            error: "Event offer expiry must be in the future.",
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

// Remove internal historical QR token from API responses
function serializeDocument(document) {
    const { qrToken, ...safeDocument } = document;

    return {
        ...safeDocument,

        _id: document._id?.toString(),
        id: document._id?.toString(),

        memberId:
            document.memberId?.toString?.() ||
            document.memberId ||
            null,

        eventId:
            document.eventId?.toString?.() ||
            document.eventId ||
            null,

        registrationId:
            document.registrationId?.toString?.() ||
            document.registrationId ||
            null,
    };
}

// Get authenticated member and database
async function getMemberContext() {
    const session = await getAuthenticatedSession();

    if (
        !session ||
        session.role !== "member" ||
        !ObjectId.isValid(session.memberId)
    ) {
        return null;
    }

    const client = await clientPromise;

    const db = client.db(
        process.env.DB_NAME || "women_business_club"
    );

    const memberId = new ObjectId(session.memberId);

    const member = await db.collection("members").findOne(
        {
            _id: memberId,
            role: "member",
        },
        {
            projection: {
                fullName: 1,
                email: 1,
                mobile: 1,
                accountStatus: 1,
                membershipStatus: 1,
                paymentStatus: 1,
            },
        }
    );

    if (!member) {
        return null;
    }

    const memberCanAccess =
        member.accountStatus === "active" &&
        member.membershipStatus === "active" &&
        member.paymentStatus === "paid";

    return {
        db,
        member,
        memberId,
        memberCanAccess,
    };
}

// Determine whether a physical ticket has been issued
function getTicketDetails(registration) {
    const paymentStatus = String(
        registration.paymentStatus || ""
    ).toLowerCase();

    const paymentIsValid =
        paymentStatus === "not required" ||
        successfulPaymentStatuses.includes(paymentStatus);

    // Support new records and older records
    const hasTicketIssueRecord =
        Object.prototype.hasOwnProperty.call(
            registration,
            "ticketIssued"
        )
            ? registration.ticketIssued === true
            : Boolean(registration.ticketIssuedAt);

    const ticketIssued =
        registration.status === "Confirmed" &&
        Boolean(registration.ticketId) &&
        paymentIsValid &&
        hasTicketIssueRecord;

    return {
        ticketIssued,
    };
}

// ============================================================
// GET: Load logged-in member's event data
// ============================================================

export async function GET() {
    try {
        const context = await getMemberContext();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login first.",
                },
                { status: 401 }
            );
        }

        if (!context.memberCanAccess) {
            return NextResponse.json(
                {
                    success: false,
                    message: "An active and paid membership is required.",
                },
                { status: 403 }
            );
        }

        const { db, memberId } = context;

        // Support ObjectId and legacy string member IDs
        const memberIdValues = [
            memberId,
            memberId.toString(),
        ];

        const memberFilter = {
            memberId: {
                $in: memberIdValues,
            },
        };

        // Fetch member proposals, bookings and cancellation requests
        const [
            requests,
            registrations,
            cancellationRequests,
        ] = await Promise.all([
            db.collection("eventRequests")
                .find(memberFilter)
                .sort({ createdAt: -1 })
                .limit(100)
                .toArray(),

            db.collection("eventRegistrations")
                .find(memberFilter)
                .sort({ createdAt: -1 })
                .limit(100)
                .toArray(),

            db.collection("eventCancellationRequests")
                .find(memberFilter)
                .sort({ createdAt: -1 })
                .limit(100)
                .toArray(),
        ]);

        // Collect event IDs from member bookings
        const eventIds = [
            ...new Set(
                registrations
                    .map((registration) =>
                        registration.eventId?.toString?.() ||
                        String(registration.eventId || "")
                    )
                    .filter(Boolean)
            ),
        ];

        const objectIds = eventIds
            .filter((id) => ObjectId.isValid(id))
            .map((id) => new ObjectId(id));

        const eventConditions = [];

        if (objectIds.length > 0) {
            eventConditions.push({
                _id: {
                    $in: objectIds,
                },
            });
        }

        if (eventIds.length > 0) {
            eventConditions.push({
                _id: {
                    $in: eventIds,
                },
            });
        }

        // Fetch actual event details
        let events = [];

        if (eventConditions.length > 0) {
            events = await db.collection("events")
                .find({
                    $or: eventConditions,
                })
                .toArray();
        }

        // Create event lookup map
        const eventMap = new Map(
            events.map((event) => [
                event._id.toString(),
                event,
            ])
        );

        // Attach event details and physical ticket information
        const formattedRegistrations = registrations.map(
            (registration) => {
                const eventId =
                    registration.eventId?.toString?.() ||
                    String(registration.eventId || "");

                const event = eventMap.get(eventId);

                const ticketDetails =
                    getTicketDetails(registration);

                const formattedRegistration = {
                    ...registration,

                    eventTitle:
                        registration.eventTitle ||
                        event?.title ||
                        "WBC Event",

                    eventDate:
                        registration.eventDate ||
                        event?.date ||
                        "",

                    eventTime:
                        registration.eventTime ||
                        event?.time ||
                        "",

                    eventVenue:
                        registration.eventVenue ||
                        registration.venue ||
                        event?.venue ||
                        event?.location ||
                        "",

                    eventType:
                        registration.eventType ||
                        event?.type ||
                        "",

                    eventStatus:
                        event?.status || "",

                    eventOffer:
                        event?.eventOffer ||
                        disabledEventOffer,
                };

                return {
                    ...serializeDocument(formattedRegistration),

                    ticketIssued: ticketDetails.ticketIssued,
                };
            }
        );

        return NextResponse.json({
            success: true,

            requests: requests.map(serializeDocument),

            registrations: formattedRegistrations,

            cancellationRequests:
                cancellationRequests.map(serializeDocument),
        });

    } catch (error) {
        console.error("Member events GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load event data.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// POST: Submit an event proposal or cancellation request
// ============================================================

export async function POST(request) {
    try {
        const context = await getMemberContext();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login first.",
                },
                { status: 401 }
            );
        }

        if (!context.memberCanAccess) {
            return NextResponse.json(
                {
                    success: false,
                    message: "An active and paid membership is required.",
                },
                { status: 403 }
            );
        }

        const { db, member, memberId } = context;

        const body = await request.json();

        // =====================================================
        // MEMBER EVENT PROPOSAL
        // =====================================================

        if (body.type === "proposal") {
            const title = String(body.title || "").trim();
            const date = String(body.date || "");
            const time = String(body.time || "");
            const venue = String(body.venue || "").trim();

            const eventType = String(
                body.eventType || body.typeName || ""
            ).trim();

            const description = String(
                body.description || ""
            ).trim();

            const totalSeats = Number(body.totalSeats);

            const memberTicketPrice = Number(
                body.memberTicketPrice
            );

            const nonMemberTicketPrice = Number(
                body.nonMemberTicketPrice
            );

            const registrationDeadline = String(
                body.registrationDeadline || ""
            );

            // Validate title
            if (!title || title.length > 100) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please enter a valid event title.",
                    },
                    { status: 400 }
                );
            }

            // Validate event date
            if (
                !isValidDate(date) ||
                date < getTodayInIndia()
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please select a valid future event date.",
                    },
                    { status: 400 }
                );
            }

            // Validate time
            if (!isValidTime(time)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please enter a valid event time.",
                    },
                    { status: 400 }
                );
            }

            // Validate venue
            if (!venue || venue.length > 150) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please enter a valid event venue.",
                    },
                    { status: 400 }
                );
            }

            // Validate event type
            if (!allowedEventTypes.includes(eventType)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid event type.",
                    },
                    { status: 400 }
                );
            }

            // Validate description
            if (!description || description.length > 1000) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please enter a valid event description.",
                    },
                    { status: 400 }
                );
            }

            // Validate total seats
            if (
                !Number.isInteger(totalSeats) ||
                totalSeats < 1 ||
                totalSeats > 10000
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please enter a valid total seat count.",
                    },
                    { status: 400 }
                );
            }

            // Validate member ticket price
            if (
                !Number.isInteger(memberTicketPrice) ||
                memberTicketPrice < 0 ||
                memberTicketPrice > 1000000
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid member ticket price.",
                    },
                    { status: 400 }
                );
            }

            // Validate non-member ticket price
            if (
                !Number.isInteger(nonMemberTicketPrice) ||
                nonMemberTicketPrice < 0 ||
                nonMemberTicketPrice > 1000000
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid non-member ticket price.",
                    },
                    { status: 400 }
                );
            }

            // Validate registration deadline
            if (
                !isValidDate(registrationDeadline) ||
                registrationDeadline < getTodayInIndia() ||
                registrationDeadline > date
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please select a valid registration deadline.",
                    },
                    { status: 400 }
                );
            }

            // Validate event offer
            const offerValidation = validateEventOffer(
                body.eventOffer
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

            const now = new Date();

            const newRequest = {
                title,
                date,
                time,
                venue,

                type: eventType,
                description,

                totalSeats,
                memberTicketPrice,
                nonMemberTicketPrice,
                registrationDeadline,

                // Proposed offer is saved with the request.
                // It becomes active only after Admin approval.
                eventOffer: offerValidation.eventOffer,

                status: "Pending",

                memberId,

                memberName: member.fullName || "",
                memberEmail: member.email || "",
                memberMobile: member.mobile || "",

                submittedAt: now.toISOString(),
                createdAt: now,
                updatedAt: now,
            };

            const result = await db
                .collection("eventRequests")
                .insertOne(newRequest);

            return NextResponse.json(
                {
                    success: true,

                    message: "Event proposal submitted successfully.",

                    request: serializeDocument({
                        ...newRequest,
                        _id: result.insertedId,
                    }),
                },
                { status: 201 }
            );
        }

        // =====================================================
        // EVENT CANCELLATION REQUEST
        // =====================================================

        if (body.type === "cancellation") {
            const registrationId = String(
                body.registrationId || ""
            );

            const reason = String(
                body.reason || ""
            ).trim();

            if (!ObjectId.isValid(registrationId)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid booking reference.",
                    },
                    { status: 400 }
                );
            }

            if (!reason || reason.length > 500) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please enter a valid cancellation reason.",
                    },
                    { status: 400 }
                );
            }

            const registrationObjectId = new ObjectId(
                registrationId
            );

            const memberIdValues = [
                memberId,
                memberId.toString(),
            ];

            // Verify booking belongs to logged-in member
            const registration = await db
                .collection("eventRegistrations")
                .findOne({
                    _id: registrationObjectId,

                    memberId: {
                        $in: memberIdValues,
                    },
                });

            if (!registration) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Booking not found.",
                    },
                    { status: 404 }
                );
            }

            // Prevent cancellation of failed or already cancelled bookings
            if (
                ["Failed", "Cancelled"].includes(
                    registration.status
                )
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This booking cannot be cancelled.",
                    },
                    { status: 400 }
                );
            }

            // Do not accept cancellations after event date
            const eventId =
                registration.eventId?.toString?.() ||
                String(registration.eventId || "");

            if (ObjectId.isValid(eventId)) {
                const event = await db.collection("events").findOne({
                    _id: new ObjectId(eventId),
                });

                if (
                    event?.date &&
                    event.date < getTodayInIndia()
                ) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: "This event has already taken place and can no longer be cancelled.",
                        },
                        { status: 400 }
                    );
                }
            }

            // Check existing pending or approved cancellation request
            const existingRequest = await db
                .collection("eventCancellationRequests")
                .findOne({
                    registrationId: {
                        $in: [
                            registrationObjectId,
                            registrationId,
                        ],
                    },

                    memberId: {
                        $in: memberIdValues,
                    },

                    status: {
                        $in: ["Pending", "Approved"],
                    },
                });

            if (existingRequest) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "A cancellation request already exists.",
                    },
                    { status: 409 }
                );
            }

            const now = new Date();
            const cancellationId = new ObjectId();

            const newCancellation = {
                _id: cancellationId,

                registrationId: registrationObjectId,

                eventId: registration.eventId || null,

                eventTitle:
                    registration.eventTitle || "WBC Event",

                memberId,

                fullName:
                    registration.fullName ||
                    member.fullName ||
                    "",

                email:
                    registration.email ||
                    member.email ||
                    "",

                phone:
                    registration.phone ||
                    member.mobile ||
                    "",

                ticketPrice: Number(
                    registration.ticketPrice || 0
                ),

                paymentStatus:
                    registration.paymentStatus || "Not Verified",

                reason,

                status: "Pending",

                requestedAt: now.toISOString(),
                createdAt: now,
                updatedAt: now,
            };

            // Lock booking against simultaneous cancellation requests
            const registrationCollection =
                db.collection("eventRegistrations");

            const previousCancellationFields = [
                "cancellationRequestStatus",
                "cancellationRequestId",
                "cancellationRequestedAt",
            ];

            const lockResult = await registrationCollection.updateOne(
                {
                    _id: registrationObjectId,

                    memberId: {
                        $in: memberIdValues,
                    },

                    status: {
                        $nin: ["Failed", "Cancelled"],
                    },

                    cancellationRequestStatus: {
                        $nin: ["Pending", "Approved"],
                    },
                },
                {
                    $set: {
                        cancellationRequestStatus: "Pending",

                        cancellationRequestId:
                            cancellationId.toString(),

                        cancellationRequestedAt: now,
                        updatedAt: now,
                    },
                }
            );

            if (lockResult.matchedCount === 0) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "A cancellation request already exists or this booking is no longer eligible.",
                    },
                    { status: 409 }
                );
            }

            try {
                // Save cancellation request after locking the booking
                await db.collection("eventCancellationRequests")
                    .insertOne(newCancellation);

            } catch (insertError) {
                // Restore previous booking cancellation fields
                const restoreSet = {
                    updatedAt: new Date(),
                };

                const restoreUnset = {};

                for (const field of previousCancellationFields) {
                    if (
                        Object.prototype.hasOwnProperty.call(
                            registration,
                            field
                        )
                    ) {
                        restoreSet[field] = registration[field];
                    } else {
                        restoreUnset[field] = "";
                    }
                }

                const restoreUpdate = {
                    $set: restoreSet,
                };

                if (Object.keys(restoreUnset).length > 0) {
                    restoreUpdate.$unset = restoreUnset;
                }

                await registrationCollection.updateOne(
                    {
                        _id: registrationObjectId,

                        memberId: {
                            $in: memberIdValues,
                        },

                        cancellationRequestId:
                            cancellationId.toString(),
                    },
                    restoreUpdate
                );

                throw insertError;
            }

            return NextResponse.json(
                {
                    success: true,

                    message: "Cancellation request submitted successfully.",

                    cancellation: serializeDocument(
                        newCancellation
                    ),
                },
                { status: 201 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Invalid request type.",
            },
            { status: 400 }
        );

    } catch (error) {
        console.error("Member events POST error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to process your event request.",
            },
            { status: 500 }
        );
    }
}

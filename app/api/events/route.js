
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { randomBytes } from "crypto";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET CURRENT DATE IN INDIA
function getTodayInIndia() {
    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find((p) => p.type === "year").value;
    const month = parts.find((p) => p.type === "month").value;
    const day = parts.find((p) => p.type === "day").value;

    return `${year}-${month}-${day}`;
}

// FORMAT PUBLIC EVENT DATA
function serializeEvent(event) {
    const registeredSeats = Number(
        event.registeredSeats ?? event.registrations ?? 0
    );

    const totalSeats = Number(event.totalSeats || 0);

    const {
        ticketSequence: _privateTicketSequence,
        ...publicEvent
    } = event;

    return {
        ...publicEvent,
        _id: event._id.toString(),
        id: event._id.toString(),
        registrations: registeredSeats,
        registeredSeats,
        availableSeats: Math.max(totalSeats - registeredSeats, 0),
        isFull: totalSeats > 0 && registeredSeats >= totalSeats,
    };
}

// CLEAN USER INPUT
function cleanText(value, maxLength = 5000) {
    return String(value || "").trim().slice(0, maxLength);
}

// NORMALIZE PHONE NUMBER
function normalizePhone(value) {
    return String(value || "").replace(/\D/g, "");
}

// NORMALIZE PRIVACY SETTINGS
function normalizePrivacy(privacy = {}) {
    return {
        showPhone: privacy.showPhone === true,
        showEmail: privacy.showEmail === true,
        showBusiness: privacy.showBusiness !== false,
        showCity: privacy.showCity === true,
    };
}

// GET: FETCH APPROVED UPCOMING EVENTS
export async function GET() {
    try {
        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const today = getTodayInIndia();

        const events = await db.collection("events")
            .find({
                status: "Upcoming",
                date: { $gte: today },
            })
            .sort({ date: 1, time: 1 })
            .limit(100)
            .toArray();

        return NextResponse.json({
            success: true,
            events: events.map(serializeEvent),
        });

    } catch (error) {
        console.error("Public events GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load upcoming events.",
            },
            { status: 500 }
        );
    }
}

// POST: REGISTER ATTENDEE AND ISSUE EVENT TICKET
export async function POST(request) {
    let db = null;
    let reservedEventId = null;

    try {
        const body = await request.json();

        const eventId = String(body.eventId || "").trim();
        const attendeeType = String(body.attendeeType || "").trim();

        let fullName = cleanText(body.fullName, 100);
        let email = cleanText(body.email, 254).toLowerCase();
        let phone = cleanText(body.phone, 20);

        let memberId = null;
        let city = "";

        // BUSINESS DETAILS
        let businessName = "";
        let businessCategory = "";
        let businessDescription = "";
        let website = "";
        let instagram = "";

        // PUBLIC PROFILE PRIVACY
        let privacy = normalizePrivacy();

        // VALIDATE EVENT ID
        if (!ObjectId.isValid(eventId)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid event.",
                },
                { status: 400 }
            );
        }

        // VALIDATE ATTENDEE TYPE
        if (!["Member", "Non-Member"].includes(attendeeType)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid attendee type.",
                },
                { status: 400 }
            );
        }

        // MEMBER: VERIFY ACCOUNT USING SERVER SESSION
        if (attendeeType === "Member") {
            const session = await getAuthenticatedSession();

            if (
                !session ||
                session.role !== "member" ||
                !ObjectId.isValid(session.memberId)
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message:
                            "Please login with your member account to book as a member.",
                    },
                    { status: 401 }
                );
            }

            const client = await clientPromise;

            db = client.db(
                process.env.DB_NAME || "women_business_club"
            );

            memberId = new ObjectId(session.memberId);

            const member = await db.collection("members").findOne({
                _id: memberId,
                role: "member",
            });

            if (!member) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Member account not found.",
                    },
                    { status: 404 }
                );
            }

            if (member.accountStatus !== "active") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Your account is not active.",
                    },
                    { status: 403 }
                );
            }

            if (member.membershipStatus !== "active") {
                return NextResponse.json(
                    {
                        success: false,
                        message:
                            "An active membership is required for member booking.",
                    },
                    { status: 403 }
                );
            }

            if (
                String(member.paymentStatus || "").toLowerCase() !== "paid"
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message:
                            "Your membership payment must be completed before booking as a member.",
                    },
                    { status: 403 }
                );
            }

            // VERIFIED MEMBER DETAILS
            fullName = cleanText(member.fullName, 100);
            email = cleanText(member.email, 254).toLowerCase();
            phone = cleanText(member.mobile, 20);

            // MEMBER BUSINESS DETAILS FROM PROFILE
            businessName = cleanText(member.businessName, 150);

            businessCategory = cleanText(
                member.businessCategory || member.category,
                150
            );

            businessDescription = cleanText(
                member.businessDescription ||
                member.about ||
                member.description,
                3000
            );

            website = cleanText(member.website, 300);

            instagram = cleanText(
                member.instagram || member.instagramHandle,
                150
            );

            city = cleanText(member.city, 100);

            // RESPECT MEMBER PROFILE PRIVACY SETTINGS
            privacy = normalizePrivacy(member.privacy || {});
        }

        // NON-MEMBER DETAILS FROM REGISTRATION FORM
        if (attendeeType === "Non-Member") {
            businessName = cleanText(body.businessName, 150);
            businessCategory = cleanText(body.businessCategory, 150);

            businessDescription = cleanText(
                body.businessDescription,
                3000
            );

            website = cleanText(body.website, 300);
            instagram = cleanText(body.instagram, 150);

            // CONTACT INFORMATION PRIVATE BY DEFAULT
            privacy = normalizePrivacy({
                showPhone: false,
                showEmail: false,
                showBusiness: true,
                showCity: false,
            });
        }

        // VALIDATE ATTENDEE NAME
        if (!fullName) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter a valid full name.",
                },
                { status: 400 }
            );
        }

        // VALIDATE EMAIL
        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            email.length > 254
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter a valid email address.",
                },
                { status: 400 }
            );
        }

        // VALIDATE MOBILE NUMBER
        if (!/^[0-9]{10}$/.test(phone)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter a valid 10-digit phone number.",
                },
                { status: 400 }
            );
        }

        // NORMALIZED PHONE FOR DUPLICATE CHECK
        const normalizedPhone = normalizePhone(phone);

        // CONNECT DATABASE IF NOT ALREADY CONNECTED
        if (!db) {
            const client = await clientPromise;

            db = client.db(
                process.env.DB_NAME || "women_business_club"
            );
        }

        const events = db.collection("events");
        const registrations = db.collection("eventRegistrations");

        const eventObjectId = new ObjectId(eventId);
        const today = getTodayInIndia();

        // FETCH EVENT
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

        // CHECK EVENT AVAILABILITY
        if (
            event.status !== "Upcoming" ||
            !event.date ||
            event.date < today
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "This event is not available for registration.",
                },
                { status: 400 }
            );
        }

        // CHECK REGISTRATION DEADLINE
        if (
            event.registrationDeadline &&
            event.registrationDeadline < today
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Registration deadline has passed.",
                },
                { status: 400 }
            );
        }

        // VALIDATE SEAT CAPACITY
        const totalSeats = Number(event.totalSeats);

        if (
            !Number.isInteger(totalSeats) ||
            totalSeats < 1 ||
            totalSeats > 10000
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Event seat capacity is not configured correctly.",
                },
                { status: 400 }
            );
        }

        // GET TICKET PRICE FROM DATABASE
        const rawPrice =
            attendeeType === "Member"
                ? event.memberTicketPrice
                : event.nonMemberTicketPrice;

        const ticketPrice =
            rawPrice === undefined ||
                rawPrice === null ||
                rawPrice === ""
                ? null
                : Number(rawPrice);

        if (
            ticketPrice === null ||
            !Number.isInteger(ticketPrice) ||
            ticketPrice < 0 ||
            ticketPrice > 1000000
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event ticket price is invalid.",
                },
                { status: 400 }
            );
        }

        // DATABASE INDEXES

        // Existing unique email protection
        await registrations.createIndex(
            {
                eventId: 1,
                normalizedEmail: 1,
            },
            {
                unique: true,
                partialFilterExpression: {
                    normalizedEmail: { $type: "string" },
                },
            }
        );

        // Phone lookup index
        await registrations.createIndex({
            eventId: 1,
            normalizedPhone: 1,
        });

        // Member account lookup index
        await registrations.createIndex({
            eventId: 1,
            memberId: 1,
        });

        // REGISTRATION NUMBER INDEX
        await registrations.createIndex(
            {
                eventId: 1,
                registrationNumber: 1,
            },
            {
                unique: true,
                partialFilterExpression: {
                    registrationNumber: { $type: "number" },
                },
            }
        );

        // REGISTRATION ID INDEX
        await registrations.createIndex(
            {
                registrationId: 1,
            },
            {
                unique: true,
                partialFilterExpression: {
                    registrationId: { $type: "string" },
                },
            }
        );

        // TICKET NUMBER INDEX
        await registrations.createIndex(
            {
                ticketNumber: 1,
            },
            {
                unique: true,
                partialFilterExpression: {
                    ticketNumber: { $type: "string" },
                },
            }
        );

        // TICKET ID INDEX
        await registrations.createIndex(
            {
                ticketId: 1,
            },
            {
                unique: true,
                partialFilterExpression: {
                    ticketId: { $type: "string" },
                },
            }
        );

        // UNIQUE PUBLIC BUSINESS PROFILE ID
        await registrations.createIndex(
            {
                businessProfileId: 1,
            },
            {
                unique: true,
                partialFilterExpression: {
                    businessProfileId: { $type: "string" },
                },
            }
        );

        // EVENT REGISTRATION FILTER
        // Supports both ObjectId and older string event IDs.
        const eventRegistrationFilter = {
            $or: [
                { eventId: eventObjectId },
                { eventId },
            ],
        };

        // DUPLICATE CHECK

        let duplicateIdentityFilter;

        if (attendeeType === "Member") {
            // MEMBER:
            // Check authenticated member ID and account email.
            duplicateIdentityFilter = {
                $or: [
                    { memberId },
                    { memberId: memberId.toString() },
                    { normalizedEmail: email },
                    { email },
                ],
            };
        } else {
            // NON-MEMBER:
            // Matching email OR matching mobile is enough.
            duplicateIdentityFilter = {
                $or: [
                    { normalizedEmail: email },
                    { email },
                    { normalizedPhone },
                    { phone },
                ],
            };
        }

        const existingRegistration = await registrations.findOne({
            $and: [
                eventRegistrationFilter,
                duplicateIdentityFilter,
                {
                    status: {
                        $nin: ["Cancelled", "cancelled"],
                    },
                },
            ],
        });

        if (existingRegistration) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "You have already registered for this event.",
                },
                { status: 409 }
            );
        }

        // VALIDATE BUSINESS DETAILS AFTER DUPLICATE CHECK
        if (
            !businessName ||
            !businessCategory ||
            !businessDescription
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        attendeeType === "Member"
                            ? "Please complete your business name, category and About section in your member profile before registering."
                            : "Please enter your business name, category and business description.",
                },
                { status: 400 }
            );
        }

        // GENERATE EVENT-WISE REGISTRATION SEQUENCE
        const existingRegistrationCount =
            await registrations.countDocuments(
                eventRegistrationFilter
            );

        const highestExistingRegistration = await registrations
            .find({
                $and: [
                    eventRegistrationFilter,
                    {
                        registrationNumber: {
                            $type: "number",
                        },
                    },
                ],
            })
            .sort({
                registrationNumber: -1,
            })
            .limit(1)
            .next();

        const sequenceBase = Math.max(
            existingRegistrationCount,
            Number(highestExistingRegistration?.registrationNumber || 0),
            Number(event.ticketSequence || 0)
        );

        // CURRENT REGISTERED SEATS
        const currentSeatsExpression = {
            $ifNull: [
                "$registeredSeats",
                {
                    $ifNull: ["$registrations", 0],
                },
            ],
        };

        // ATOMIC EVENT FILTER
        const eventFilter = {
            _id: eventObjectId,
            status: "Upcoming",
            date: { $gte: today },
            totalSeats: { $gte: 1 },
            $expr: {
                $lt: [
                    currentSeatsExpression,
                    "$totalSeats",
                ],
            },
        };

        if (event.registrationDeadline) {
            eventFilter.registrationDeadline = {
                $gte: today,
            };
        }

        const now = new Date();

        // RESERVE SEAT AND INCREMENT SEQUENCE ATOMICALLY
        const reservedEvent = await events.findOneAndUpdate(
            eventFilter,
            [
                {
                    $set: {
                        registeredSeats: {
                            $add: [
                                currentSeatsExpression,
                                1,
                            ],
                        },
                        registrations: {
                            $add: [
                                currentSeatsExpression,
                                1,
                            ],
                        },
                        ticketSequence: {
                            $add: [
                                {
                                    $max: [
                                        {
                                            $ifNull: [
                                                "$ticketSequence",
                                                0,
                                            ],
                                        },
                                        sequenceBase,
                                    ],
                                },
                                1,
                            ],
                        },
                        updatedAt: now,
                    },
                },
            ],
            {
                returnDocument: "after",
            }
        );

        const reservedEventDocument =
            reservedEvent && "value" in reservedEvent
                ? reservedEvent.value
                : reservedEvent;

        if (!reservedEventDocument) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Sorry, all seats are booked or registration is closed.",
                },
                { status: 409 }
            );
        }

        reservedEventId = eventObjectId;

        // GENERATE UNIQUE REGISTRATION AND TICKET IDENTIFIERS
        const registrationObjectId = new ObjectId();

        const registrationNumber = Number(
            reservedEventDocument.ticketSequence
        );

        const registrationNumberLabel =
            String(registrationNumber).padStart(3, "0");

        const registrationId =
            `WBC-REG-${registrationObjectId.toString().toUpperCase()}`;

        const ticketNumber =
            `WBC-TKT-${registrationObjectId.toString().toUpperCase()}`;

        const ticketId =
            `WBC-${randomBytes(32).toString("hex").toUpperCase()}`;

        // UNIQUE PUBLIC BUSINESS PROFILE TOKEN
        const businessProfileId =
            randomBytes(24).toString("hex");

        const businessProfilePath =
            `/business/profile/${businessProfileId}`;

        const ticketVerificationPath =
            `/events/verify/${ticketId}`;

        // PAYMENT STATUS
        // Demo payment behaviour is intentionally preserved.
        const isFreeTicket = ticketPrice === 0;

        const paymentStatus = isFreeTicket
            ? "Not Required"
            : "Paid";

        const paymentDetails = isFreeTicket
            ? {}
            : {
                paymentVerifiedAt: now,
                paymentVerifiedBy: "Demo Payment System",
                paymentVerificationMethod: "Demo Payment",
            };

        // CREATE COMPLETE REGISTRATION DOCUMENT
        const newRegistration = {
            _id: registrationObjectId,

            eventId: eventObjectId,
            eventTitle: event.title,
            eventDate: event.date || null,
            eventTime: event.time || null,

            eventVenue:
                event.venue ||
                event.location ||
                "To be announced",

            eventType: event.type || "Community Event",

            memberId,

            fullName,
            email,
            normalizedEmail: email,
            phone,
            normalizedPhone,

            attendeeType,
            ticketPrice,

            // BUSINESS DETAILS FOR MARKETING TOOLKIT
            businessName,
            businessCategory,
            businessDescription,
            website,
            instagram,
            city,

            // PRIVACY SETTINGS FOR PUBLIC PROFILE
            privacy,

            // UNIQUE PUBLIC BUSINESS PROFILE
            businessProfileId,
            businessProfilePath,

            // UNIQUE REGISTRATION ID
            registrationId,

            registrationNumber,
            registrationNumberLabel,

            // UNIQUE TICKET NUMBER
            ticketNumber,

            status: "Confirmed",

            // PAYMENT INFORMATION
            paymentStatus,
            ...paymentDetails,

            // TICKET INFORMATION
            ticketIssued: true,
            ticketId,
            ticketVerificationPath,
            ticketIssuedAt: now,

            // CHECK-IN STATUS
            checkInStatus: "Not Checked In",

            submittedAt: now.toISOString(),
            createdAt: now,
            updatedAt: now,
        };

        // SAVE REGISTRATION
        const result = await registrations.insertOne(
            newRegistration
        );

        // REGISTRATION SAVED; DO NOT ROLLBACK RESERVED SEAT.
        reservedEventId = null;

        // UPDATE MATCHING MEMBER WAITING-LIST ENTRY
        if (memberId) {
            try {
                await db.collection("eventWaitlist").updateOne(
                    {
                        $and: [
                            {
                                $or: [
                                    { eventId: eventObjectId },
                                    { eventId },
                                ],
                            },
                            {
                                $or: [
                                    { memberId },
                                    { memberId: memberId.toString() },
                                ],
                            },
                            {
                                status: {
                                    $in: ["Waiting", "Invited"],
                                },
                            },
                        ],
                    },
                    {
                        $set: {
                            status: "Confirmed",
                            registrationId: result.insertedId,
                            confirmedAt: now,
                            updatedAt: now,
                        },
                    }
                );

            } catch (waitlistError) {
                console.error(
                    "Waiting list status update error:",
                    waitlistError
                );
            }
        }

        // RETURN REGISTRATION TO FRONTEND
        const responseRegistration = {
            ...newRegistration,

            _id: result.insertedId.toString(),
            id: result.insertedId.toString(),

            eventId: eventObjectId.toString(),
            memberId: memberId?.toString() || null,
        };

        return NextResponse.json(
            {
                success: true,
                message: isFreeTicket
                    ? "Your free event registration is confirmed. Your Entry Ticket and Marketing Toolkit are ready."
                    : "Demo payment successful. Your registration is confirmed and your Entry Ticket and Marketing Toolkit are ready. This is not a real payment transaction.",
                registration: responseRegistration,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error(
            "Public event registration error:",
            error
        );

        // ROLLBACK RESERVED SEAT IF REGISTRATION INSERT FAILS
        if (db && reservedEventId) {
            try {
                const currentSeatsExpression = {
                    $ifNull: [
                        "$registeredSeats",
                        {
                            $ifNull: ["$registrations", 0],
                        },
                    ],
                };

                await db.collection("events").updateOne(
                    {
                        _id: reservedEventId,
                    },
                    [
                        {
                            $set: {
                                registeredSeats: {
                                    $max: [
                                        {
                                            $subtract: [
                                                currentSeatsExpression,
                                                1,
                                            ],
                                        },
                                        0,
                                    ],
                                },
                                registrations: {
                                    $max: [
                                        {
                                            $subtract: [
                                                currentSeatsExpression,
                                                1,
                                            ],
                                        },
                                        0,
                                    ],
                                },
                                updatedAt: new Date(),
                            },
                        },
                    ]
                );

            } catch (rollbackError) {
                console.error(
                    "Event seat rollback error:",
                    rollbackError
                );
            }
        }

        if (error.code === 11000) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "You have already registered for this event.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Unable to submit event registration.",
            },
            { status: 500 }
        );
    }
}


import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Get today's date in Indian timezone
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

    const member = await db.collection("members").findOne({
        _id: memberId,
        role: "member",
    });

    if (!member || member.accountStatus !== "active") {
        return null;
    }

    return {
        db,
        member,
        memberId,
    };
}

// GET: Get logged-in member's waiting list status
export async function GET() {
    try {
        const context = await getMemberContext();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login with an active member account.",
                },
                { status: 401 }
            );
        }

        const { db, member, memberId } = context;

        const memberEmail = String(
            member.email || ""
        ).trim().toLowerCase();

        const waitlist = db.collection("eventWaitlist");

        // Find only this member's waiting list entries
        const memberIdValues = [
            memberId,
            memberId.toString(),
        ];

        const entries = await waitlist
            .find({
                memberId: { $in: memberIdValues },
            })
            .sort({ joinedAt: -1 })
            .limit(100)
            .toArray();

        if (entries.length === 0) {
            return NextResponse.json({
                success: true,
                waitingList: [],
            });
        }

        // Collect event IDs
        const eventIdValues = [];

        for (const entry of entries) {
            if (entry.eventId) {
                eventIdValues.push(entry.eventId);

                eventIdValues.push(
                    entry.eventId.toString()
                );
            }
        }

        // Fetch related event details
        const validEventIds = [
            ...new Set(
                eventIdValues
                    .filter((id) => ObjectId.isValid(id.toString()))
                    .map((id) => id.toString())
            ),
        ].map((id) => new ObjectId(id));

        const events = await db.collection("events")
            .find({
                _id: { $in: validEventIds },
            })
            .project({
                title: 1,
                date: 1,
                time: 1,
                location: 1,
                venue: 1,
                status: 1,
            })
            .toArray();

        const eventMap = new Map(
            events.map((event) => [
                event._id.toString(),
                event,
            ])
        );

        // Find actual active registrations of this member
        const activeRegistrations = await db
            .collection("eventRegistrations")
            .find({
                eventId: {
                    $in: eventIdValues,
                },

                status: { $ne: "Cancelled" },

                $or: [
                    {
                        memberId: {
                            $in: memberIdValues,
                        },
                    },
                    {
                        normalizedEmail: memberEmail,
                    },
                    {
                        email: memberEmail,
                    },
                ],
            })
            .project({
                eventId: 1,
                status: 1,
                ticketId: 1,
                ticketIssued: 1,
                paymentStatus: 1,
            })
            .toArray();

        const confirmedEventIds = new Set(
            activeRegistrations.map((registration) =>
                registration.eventId?.toString()
            )
        );

        // Prepare member's waiting list status
        const formattedEntries = await Promise.all(
            entries.map(async (entry) => {
                const eventId = entry.eventId?.toString();

                const event = eventMap.get(eventId);

                const isConfirmed =
                    confirmedEventIds.has(eventId);

                let displayStatus = entry.status;

                // Actual registration takes priority
                if (isConfirmed) {
                    displayStatus = "Confirmed";
                } else if (entry.status === "Invited") {
                    displayStatus = "Seat Available";
                }

                // Calculate queue position for waiting entries
                let queuePosition = null;

                if (
                    entry.status === "Waiting" &&
                    entry.joinedAt
                ) {
                    queuePosition = await waitlist.countDocuments({
                        $and: [
                            {
                                $or: [
                                    { eventId: entry.eventId },
                                    { eventId },
                                ],
                            },
                            {
                                status: "Waiting",
                            },
                            {
                                joinedAt: {
                                    $lte: entry.joinedAt,
                                },
                            },
                        ],
                    });
                }

                return {
                    id: entry._id.toString(),

                    eventId,

                    eventTitle:
                        event?.title ||
                        entry.eventTitle ||
                        "Event",

                    eventDate: event?.date || null,
                    eventTime: event?.time || null,

                    eventLocation:
                        event?.location ||
                        event?.venue ||
                        "",

                    eventStatus: event?.status || "Unknown",

                    fullName: entry.fullName,
                    email: entry.email,

                    status: displayStatus,

                    waitingListStatus: entry.status,

                    queuePosition,

                    joinedAt: entry.joinedAt || null,

                    invitedAt: entry.invitedAt || null,
                };
            })
        );

        return NextResponse.json({
            success: true,
            waitingList: formattedEntries,
        });

    } catch (error) {
        console.error(
            "Member waiting list GET error:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load your waiting list.",
            },
            { status: 500 }
        );
    }
}

// POST: Join event waiting list (Members only)
export async function POST(request) {
    try {
        const context = await getMemberContext();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login with an active member account.",
                },
                { status: 401 }
            );
        }

        const { db, member, memberId } = context;

        // Require an active paid membership
        if (
            member.membershipStatus !== "active" ||
            member.paymentStatus !== "paid"
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "An active paid membership is required to join the waiting list.",
                },
                { status: 403 }
            );
        }

        const body = await request.json();

        const eventId = String(body.eventId || "");

        // Validate event ID
        if (!ObjectId.isValid(eventId)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid event.",
                },
                { status: 400 }
            );
        }

        // Use verified member account details
        const fullName = String(
            member.fullName || ""
        ).trim();

        const email = String(
            member.email || ""
        ).trim().toLowerCase();

        const phone = String(
            member.mobile || ""
        ).trim();

        // Validate member details
        if (!fullName || fullName.length > 100) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your member profile name is invalid.",
                },
                { status: 400 }
            );
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            email.length > 254
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your member profile email is invalid.",
                },
                { status: 400 }
            );
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your member profile phone number is invalid.",
                },
                { status: 400 }
            );
        }

        const eventObjectId = new ObjectId(eventId);
        const today = getTodayInIndia();

        // Find event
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

        // Check event availability
        if (
            event.status !== "Upcoming" ||
            !event.date ||
            event.date < today
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This event is not available.",
                },
                { status: 400 }
            );
        }

        // Check registration deadline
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

        // Check event capacity
        const totalSeats = Number(event.totalSeats);

        if (
            !Number.isInteger(totalSeats) ||
            totalSeats < 1
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event seat capacity is not configured correctly.",
                },
                { status: 400 }
            );
        }

        const registeredSeats = Number(
            event.registeredSeats ?? event.registrations ?? 0
        );

        if (registeredSeats < totalSeats) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Seats are available. Please register for the event directly.",
                    seatsAvailable: true,
                },
                { status: 409 }
            );
        }

        const registrations = db.collection(
            "eventRegistrations"
        );

        const waitlist = db.collection(
            "eventWaitlist"
        );

        // Prevent joining if already registered
        const existingRegistration = await registrations.findOne({
            $and: [
                {
                    $or: [
                        { eventId: eventObjectId },
                        { eventId },
                    ],
                },
                {
                    normalizedEmail: email,
                },
                {
                    status: { $ne: "Cancelled" },
                },
            ],
        });

        if (existingRegistration) {
            return NextResponse.json(
                {
                    success: false,
                    message: "You are already registered for this event.",
                },
                { status: 409 }
            );
        }

        // Create unique index to prevent duplicate waiting-list entries
        await waitlist.createIndex(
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

        const existingEntry = await waitlist.findOne({
            eventId: eventObjectId,
            normalizedEmail: email,
        });

        if (existingEntry) {
            return NextResponse.json(
                {
                    success: false,
                    message: "You have already joined this event's waiting list.",
                },
                { status: 409 }
            );
        }

        const now = new Date();

        const newEntry = {
            eventId: eventObjectId,
            eventTitle: event.title,

            memberId,
            fullName,
            email,
            normalizedEmail: email,
            phone,

            attendeeType: "Member",

            status: "Waiting",

            joinedAt: now,
            createdAt: now,
            updatedAt: now,
        };

        const result = await waitlist.insertOne(newEntry);

        // Calculate queue position
        const queuePosition = await waitlist.countDocuments({
            eventId: eventObjectId,
            status: "Waiting",
            joinedAt: { $lte: now },
        });

        return NextResponse.json(
            {
                success: true,

                message: "You have successfully joined the event waiting list.",

                waitingList: {
                    id: result.insertedId.toString(),

                    eventId: eventObjectId.toString(),

                    eventTitle: event.title,

                    status: "Waiting",

                    queuePosition,
                },
            },
            { status: 201 }
        );

    } catch (error) {
        console.error(
            "Event waiting list POST error:",
            error
        );

        if (error.code === 11000) {
            return NextResponse.json(
                {
                    success: false,
                    message: "You have already joined this event's waiting list.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Unable to join the event waiting list.",
            },
            { status: 500 }
        );
    }
}
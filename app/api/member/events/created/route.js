
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getIdString(value) {
    return value?.toString?.() || String(value || "");
}

function isTicketIssued(registration) {
    const paymentStatus = String(
        registration.paymentStatus || ""
    ).trim().toLowerCase();

    const paymentIsValid =
        paymentStatus === "not required" ||
        ["paid", "captured", "success", "completed"].includes(
            paymentStatus
        );

    const hasTicketRecord =
        Object.prototype.hasOwnProperty.call(
            registration,
            "ticketIssued"
        )
            ? registration.ticketIssued === true
            : Boolean(registration.ticketIssuedAt);

    return (
        registration.status === "Confirmed" &&
        Boolean(registration.ticketId) &&
        paymentIsValid &&
        hasTicketRecord
    );
}

export async function GET() {
    try {
        // Authenticate member
        const session = await getAuthenticatedSession();

        if (
            !session ||
            session.role !== "member" ||
            !ObjectId.isValid(session.memberId)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login with your member account.",
                },
                { status: 401 }
            );
        }

        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const memberId = new ObjectId(session.memberId);

        // Verify active and paid membership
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

        if (
            member.accountStatus !== "active" ||
            member.membershipStatus !== "active" ||
            member.paymentStatus !== "paid"
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "An active and paid membership is required.",
                },
                { status: 403 }
            );
        }

        const memberIdValues = [
            memberId,
            memberId.toString(),
        ];

        // Find only this member's own proposals
        const ownRequests = await db
            .collection("eventRequests")
            .find({
                memberId: {
                    $in: memberIdValues,
                },
            })
            .project({
                _id: 1,
            })
            .toArray();

        const requestIds = ownRequests.map(
            (request) => getIdString(request._id)
        );

        const requestObjectIds = requestIds
            .filter((id) => ObjectId.isValid(id))
            .map((id) => new ObjectId(id));

        // Find events created by this member,
        // including events linked to their approved proposals.
        const eventConditions = [
            {
                memberId: {
                    $in: memberIdValues,
                },
            },
        ];

        if (requestObjectIds.length > 0) {
            eventConditions.push({
                eventRequestId: {
                    $in: requestObjectIds,
                },
            });
        }

        if (requestIds.length > 0) {
            eventConditions.push({
                eventRequestId: {
                    $in: requestIds,
                },
            });
        }

        const events = await db.collection("events")
            .find({
                $or: eventConditions,
            })
            .sort({
                date: 1,
                createdAt: -1,
            })
            .toArray();

        if (events.length === 0) {
            return NextResponse.json({
                success: true,
                events: [],
            });
        }

        const eventObjectIds = events.map(
            (event) => event._id
        );

        const eventIdStrings = events.map(
            (event) => event._id.toString()
        );

        // Fetch registrations for these events only
        const registrations = await db
            .collection("eventRegistrations")
            .find({
                $or: [
                    {
                        eventId: {
                            $in: eventObjectIds,
                        },
                    },
                    {
                        eventId: {
                            $in: eventIdStrings,
                        },
                    },
                ],
            })
            .sort({
                createdAt: -1,
            })
            .toArray();

        // Group registrations by event ID
        const registrationsByEvent = new Map();

        for (const registration of registrations) {
            const eventId = getIdString(
                registration.eventId
            );

            if (!registrationsByEvent.has(eventId)) {
                registrationsByEvent.set(eventId, []);
            }

            registrationsByEvent.get(eventId).push(registration);
        }

        // Prepare organizer dashboard data
        const formattedEvents = events.map((event) => {
            const eventId = event._id.toString();

            const attendees =
                registrationsByEvent.get(eventId) || [];

            // Cancelled bookings do not occupy seats
            const activeRegistrations = attendees.filter(
                (registration) =>
                    registration.status !== "Cancelled"
            );

            const memberRegistrations =
                activeRegistrations.filter(
                    (registration) =>
                        registration.attendeeType === "Member"
                ).length;

            const nonMemberRegistrations =
                activeRegistrations.filter(
                    (registration) =>
                        registration.attendeeType === "Non-Member"
                ).length;

            const totalSeats = Math.max(
                Number(event.totalSeats) || 0,
                0
            );

            // Only necessary attendee information is returned.
            // Email, phone and internal member IDs stay private.
            const formattedAttendees = attendees.map(
                (registration) => {
                    const ticketIssued =
                        isTicketIssued(registration);

                    return {
                        id: getIdString(registration._id),

                        fullName:
                            registration.fullName ||
                            "Name not provided",

                        attendeeType:
                            registration.attendeeType ||
                            "Not specified",

                        status:
                            registration.status ||
                            "Registration Requested",

                        paymentStatus:
                            registration.paymentStatus ||
                            "Not Verified",

                        ticketIssued,

                        ticketId: ticketIssued
                            ? registration.ticketId
                            : null,

                        attendanceStatus:
                            registration.attendanceStatus ||
                            "Not Marked",

                        registeredAt:
                            registration.submittedAt ||
                            registration.createdAt ||
                            null,
                    };
                }
            );

            return {
                id: eventId,
                _id: eventId,

                title: event.title || "WBC Event",
                date: event.date || "",
                time: event.time || "",

                location:
                    event.location ||
                    event.venue ||
                    "",

                type: event.type || "",
                status: event.status || "",

                totalSeats,

                totalRegistrations:
                    activeRegistrations.length,

                memberRegistrations,

                nonMemberRegistrations,

                seatsLeft: Math.max(
                    totalSeats - activeRegistrations.length,
                    0
                ),

                isFull:
                    activeRegistrations.length >= totalSeats,

                // Includes cancelled records for history.
                attendees: formattedAttendees,
            };
        });

        return NextResponse.json({
            success: true,
            events: formattedEvents,
        });

    } catch (error) {
        console.error(
            "Member created events GET error:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load your created event details.",
            },
            { status: 500 }
        );
    }
}

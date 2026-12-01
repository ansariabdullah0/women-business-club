
// import { NextResponse } from "next/server";
// import { ObjectId } from "mongodb";
// import clientPromise from "@/lib/mongodb";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// export async function GET(_request, { params }) {
//     try {
//         const { ticketId } = await params;

//         if (!/^WBC-[A-F0-9]{64}$/.test(String(ticketId || ""))) {
//             return NextResponse.json({
//                 success: true,
//                 valid: false,
//                 message: "This ticket code is not valid.",
//             });
//         }

//         const client = await clientPromise;

//         const db = client.db(
//             process.env.DB_NAME || "women_business_club"
//         );

//         const registration = await db
//             .collection("eventRegistrations")
//             .findOne(
//                 { ticketId },
//                 {
//                     projection: {
//                         eventId: 1,
//                         eventTitle: 1,
//                         eventDate: 1,
//                         eventTime: 1,
//                         eventVenue: 1,
//                         ticketNumber: 1,
//                         registrationNumberLabel: 1,
//                         attendeeType: 1,
//                         status: 1,
//                         paymentStatus: 1,
//                         paymentVerificationMethod: 1,
//                         ticketIssued: 1,
//                         checkInStatus: 1,
//                     },
//                 }
//             );

//         if (!registration) {
//             return NextResponse.json({
//                 success: true,
//                 valid: false,
//                 message:
//                     "Ticket not found. Please contact Women Business Club.",
//             });
//         }

//         const valid =
//             registration.ticketIssued === true &&
//             registration.status === "Confirmed" &&
//             ["Paid", "Not Required"].includes(
//                 registration.paymentStatus
//             );

//         let currentEvent = null;

//         if (
//             registration.eventId &&
//             ObjectId.isValid(registration.eventId.toString())
//         ) {
//             currentEvent = await db.collection("events").findOne(
//                 {
//                     _id: new ObjectId(
//                         registration.eventId.toString()
//                     ),
//                 },
//                 {
//                     projection: {
//                         title: 1,
//                         date: 1,
//                         time: 1,
//                         venue: 1,
//                         location: 1,
//                     },
//                 }
//             );
//         }

//         return NextResponse.json({
//             success: true,
//             valid,

//             message: valid
//                 ? "This is a valid Women Business Club event ticket."
//                 : "This ticket is not active. Please contact Women Business Club.",

//             ticket: {
//                 ticketNumber:
//                     registration.ticketNumber || "Not available",

//                 registrationNumber:
//                     registration.registrationNumberLabel || "Not available",

//                 attendeeType:
//                     registration.attendeeType || "Not available",

//                 eventTitle:
//                     currentEvent?.title ||
//                     registration.eventTitle ||
//                     "WBC Event",

//                 eventDate:
//                     currentEvent?.date ||
//                     registration.eventDate ||
//                     null,

//                 eventTime:
//                     currentEvent?.time ||
//                     registration.eventTime ||
//                     null,

//                 eventVenue:
//                     currentEvent?.venue ||
//                     currentEvent?.location ||
//                     registration.eventVenue ||
//                     "To be announced",

//                 status: registration.status,

//                 checkInStatus:
//                     registration.checkInStatus ||
//                     "Not Checked In",

//                 paymentStatus:
//                     registration.paymentVerificationMethod === "Demo Payment"
//                         ? "Demo Payment (simulation only)"
//                         : registration.paymentStatus,
//             },
//         });

//     } catch (error) {
//         console.error("Ticket verification error:", error);

//         return NextResponse.json(
//             {
//                 success: false,
//                 valid: false,
//                 message: "Unable to verify this ticket right now.",
//             },
//             { status: 500 }
//         );
//     }
// }

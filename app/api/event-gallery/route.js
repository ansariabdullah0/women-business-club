
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

// PUBLIC GET: ONLY PUBLISHED PHOTOS OF COMPLETED, NON-CANCELLED EVENTS
export async function GET() {
    try {
        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const today = getTodayInIndia();

        const events = await db.collection("events")
            .find({
                date: { $lt: today },
                status: { $ne: "Cancelled" },
            })
            .project({
                title: 1,
                date: 1,
                time: 1,
                location: 1,
                venue: 1,
                type: 1,
            })
            .sort({ date: -1 })
            .limit(300)
            .toArray();

        if (events.length === 0) {
            return NextResponse.json({
                success: true,
                albums: [],
            });
        }

        const eventIds = events.map((event) => event._id);

        const galleries = await db.collection("eventGallery")
            .find({
                eventId: { $in: eventIds },
                isPublished: true,
                photos: {
                    $exists: true,
                    $ne: [],
                },
            })
            .sort({
                eventDate: -1,
                updatedAt: -1,
            })
            .toArray();

        const eventMap = new Map(
            events.map((event) => [
                event._id.toString(),
                event,
            ])
        );

        const albums = galleries.map((gallery) => {
            const eventId = gallery.eventId?.toString?.() ||
                String(gallery.eventId || "");

            const event = eventMap.get(eventId);

            if (!event) return null;

            const photos = (
                Array.isArray(gallery.photos)
                    ? gallery.photos
                    : []
            )
                .filter((photo) => (
                    typeof photo.url === "string" &&
                    photo.url.startsWith("https://")
                ))
                .map((photo) => ({
                    id: String(photo.id || ""),
                    url: photo.url,
                    uploadedAt: photo.uploadedAt || null,
                }));

            if (photos.length === 0) return null;

            return {
                eventId,
                title: event.title || "Completed Event",
                date: event.date || "",
                time: event.time || "",
                location: event.location || event.venue || "",
                type: event.type || "Event",
                description: gallery.description || "",
                photos,
                photoCount: photos.length,
            };
        }).filter(Boolean);

        return NextResponse.json(
            {
                success: true,
                albums,
            },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );

    } catch (error) {
        console.error("Public event gallery GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load event photos.",
            },
            { status: 500 }
        );
    }
}

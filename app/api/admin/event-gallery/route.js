
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { v2 as cloudinary } from "cloudinary";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
]);

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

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

function isCompletedEvent(event) {
    return (
        Boolean(event?.date) &&
        String(event.date) < getTodayInIndia() &&
        event.status !== "Cancelled"
    );
}

function isAllowedImageSignature(buffer, mimeType) {
    if (mimeType === "image/jpeg") {
        return (
            buffer.length >= 3 &&
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff
        );
    }

    if (mimeType === "image/png") {
        return (
            buffer.length >= 8 &&
            buffer.subarray(0, 8).equals(
                Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
            )
        );
    }

    if (mimeType === "image/webp") {
        return (
            buffer.length >= 12 &&
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP"
        );
    }

    return false;
}

async function getAdminContext() {
    const session = await getAuthenticatedSession();

    if (!session || session.role !== "admin") {
        return null;
    }

    const client = await clientPromise;

    const db = client.db(
        process.env.DB_NAME || "women_business_club"
    );

    return { db };
}

function serializeEventGallery(event, gallery) {
    const eventId = event._id.toString();

    const storedPhotos = Array.isArray(gallery?.photos)
        ? gallery.photos
        : [];

    // Preserve event photos uploaded through the old Add Event form.
    const oldEventPhoto = event.eventImage
        ? [{
            id: `legacy-${eventId}`,
            url: event.eventImage,
            publicId: event.eventImagePublicId || "",
            uploadedAt: event.updatedAt || event.createdAt || null,
            legacy: true,
        }]
        : [];

    const photos = [
        ...storedPhotos,
        ...oldEventPhoto,
    ];

    return {
        eventId,
        title: event.title || "Untitled Event",
        date: event.date || "",
        time: event.time || "",
        location: event.location || event.venue || "",
        type: event.type || "",
        description: gallery?.description || "",
        isPublished: gallery?.isPublished !== false,
        photos,
        photoCount: photos.length,
    };
}

// ============================================================
// GET: COMPLETED EVENTS AND EXISTING PHOTOS
// ============================================================

export async function GET() {
    try {
        const context = await getAdminContext();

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

        const events = await db.collection("events")
            .find({
                date: { $lt: getTodayInIndia() },
                status: { $ne: "Cancelled" },
            })
            .sort({ date: -1, createdAt: -1 })
            .limit(300)
            .toArray();

        if (events.length === 0) {
            return NextResponse.json({
                success: true,
                events: [],
            });
        }

        const eventIds = events.map((event) => event._id);

        const galleries = await db.collection("eventGallery")
            .find({
                eventId: { $in: eventIds },
            })
            .toArray();

        const galleryMap = new Map(
            galleries.map((gallery) => [
                gallery.eventId.toString(),
                gallery,
            ])
        );

        const result = events.map((event) =>
            serializeEventGallery(
                event,
                galleryMap.get(event._id.toString())
            )
        );

        return NextResponse.json({
            success: true,
            events: result,
        });

    } catch (error) {
        console.error("Admin event gallery GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load completed event photos.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// POST: UPLOAD ONE PHOTO TO A COMPLETED EVENT
// ============================================================

export async function POST(request) {
    let uploadedPublicId = "";

    try {
        const context = await getAdminContext();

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

        if (
            !process.env.CLOUDINARY_CLOUD_NAME ||
            !process.env.CLOUDINARY_API_KEY ||
            !process.env.CLOUDINARY_API_SECRET
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Cloudinary is not configured.",
                },
                { status: 500 }
            );
        }

        const formData = await request.formData();

        const eventId = String(formData.get("eventId") || "").trim();
        const description = String(
            formData.get("description") || ""
        ).trim();

        const file = formData.get("image");

        if (!ObjectId.isValid(eventId)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please select a valid completed event.",
                },
                { status: 400 }
            );
        }

        if (description.length > 1000) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event highlights cannot exceed 1000 characters.",
                },
                { status: 400 }
            );
        }

        const eventObjectId = new ObjectId(eventId);

        const event = await db.collection("events").findOne({
            _id: eventObjectId,
        });

        if (!event || !isCompletedEvent(event)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Photos can only be uploaded to completed events.",
                },
                { status: 409 }
            );
        }

        if (!file || typeof file.arrayBuffer !== "function") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please select an image.",
                },
                { status: 400 }
            );
        }

        if (!ALLOWED_TYPES.has(file.type)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only JPG, PNG and WEBP images are allowed.",
                },
                { status: 400 }
            );
        }

        if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Each image must be between 1 byte and 5 MB.",
                },
                { status: 400 }
            );
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        if (!isAllowedImageSignature(buffer, file.type)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "The selected file is not a valid image.",
                },
                { status: 400 }
            );
        }

        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: `women-business-club/event-gallery/${eventId}`,
                    resource_type: "image",
                    allowed_formats: ["jpg", "jpeg", "png", "webp"],
                    transformation: [
                        {
                            width: 1600,
                            height: 1200,
                            crop: "limit",
                        },
                        {
                            quality: "auto:good",
                            fetch_format: "auto",
                        },
                    ],
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            );

            stream.end(buffer);
        });

        if (!uploadResult?.secure_url || !uploadResult?.public_id) {
            throw new Error("Cloudinary did not return a valid image.");
        }

        uploadedPublicId = uploadResult.public_id;

        const now = new Date();

        const photo = {
            id: new ObjectId().toString(),
            url: uploadResult.secure_url,
            publicId: uploadResult.public_id,
            format: uploadResult.format || "",
            bytes: uploadResult.bytes || file.size,
            uploadedAt: now,
        };

        try {
            await db.collection("eventGallery").updateOne(
                {
                    eventId: eventObjectId,
                },
                {
                    $set: {
                        eventTitle: event.title,
                        eventDate: event.date,
                        eventLocation:
                            event.location || event.venue || "",
                        description,
                        isPublished: true,
                        updatedAt: now,
                    },
                    $setOnInsert: {
                        eventId: eventObjectId,
                        createdAt: now,
                    },
                    $push: {
                        photos: photo,
                    },
                },
                {
                    upsert: true,
                }
            );
        } catch (databaseError) {
            // Clean up Cloudinary file if its database record could not be saved.
            await cloudinary.uploader.destroy(uploadedPublicId, {
                resource_type: "image",
                invalidate: true,
            });

            uploadedPublicId = "";
            throw databaseError;
        }

        return NextResponse.json(
            {
                success: true,
                message: "Event photo uploaded and published successfully.",
                photo,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Admin event gallery POST error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to upload this event photo.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// PATCH: UPDATE ALBUM DESCRIPTION / PUBLICATION STATUS
// ============================================================

export async function PATCH(request) {
    try {
        const context = await getAdminContext();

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

        const eventId = String(body.eventId || "").trim();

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

        if (!event || !isCompletedEvent(event)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Completed event not found.",
                },
                { status: 404 }
            );
        }

        const gallery = await db.collection("eventGallery").findOne({
            eventId: eventObjectId,
        });

        if (!gallery || !Array.isArray(gallery.photos) || gallery.photos.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Upload at least one photo before managing this album.",
                },
                { status: 400 }
            );
        }

        const updates = {
            updatedAt: new Date(),
        };

        if (Object.prototype.hasOwnProperty.call(body, "description")) {
            const description = String(body.description || "").trim();

            if (description.length > 1000) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Event highlights cannot exceed 1000 characters.",
                    },
                    { status: 400 }
                );
            }

            updates.description = description;
        }

        if (Object.prototype.hasOwnProperty.call(body, "isPublished")) {
            if (typeof body.isPublished !== "boolean") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid publication status.",
                    },
                    { status: 400 }
                );
            }

            updates.isPublished = body.isPublished;
        }

        await db.collection("eventGallery").updateOne(
            {
                eventId: eventObjectId,
            },
            {
                $set: updates,
            }
        );

        return NextResponse.json({
            success: true,
            message: "Event album updated successfully.",
        });

    } catch (error) {
        console.error("Admin event gallery PATCH error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to update this event album.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// DELETE: REMOVE A PHOTO FROM CLOUDINARY AND DATABASE
// ============================================================

export async function DELETE(request) {
    try {
        const context = await getAdminContext();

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

        const eventId = String(body.eventId || "").trim();
        const photoId = String(body.photoId || "").trim();

        if (!ObjectId.isValid(eventId) || !photoId) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid event or photo ID.",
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

        // Remove a photo uploaded through the old Add Event form.
        const legacyPhotoId = `legacy-${eventId}`;

        if (
            photoId === legacyPhotoId &&
            event.eventImage
        ) {
            if (
                event.eventImagePublicId &&
                process.env.CLOUDINARY_API_SECRET
            ) {
                await cloudinary.uploader.destroy(
                    event.eventImagePublicId,
                    {
                        resource_type: "image",
                        invalidate: true,
                    }
                );
            }

            await db.collection("events").updateOne(
                {
                    _id: eventObjectId,
                    eventImage: event.eventImage,
                },
                {
                    $unset: {
                        eventImage: "",
                        eventImagePublicId: "",
                    },
                    $set: {
                        updatedAt: new Date(),
                    },
                }
            );

            return NextResponse.json({
                success: true,
                message: "Previous event photo removed successfully.",
            });
        }

        const galleryCollection = db.collection("eventGallery");

        const gallery = await galleryCollection.findOne({
            eventId: eventObjectId,
        });

        if (!gallery || !Array.isArray(gallery.photos)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event photo not found.",
                },
                { status: 404 }
            );
        }

        const photo = gallery.photos.find(
            (item) => String(item.id) === photoId
        );

        if (!photo) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Event photo not found.",
                },
                { status: 404 }
            );
        }

        if (photo.publicId) {
            await cloudinary.uploader.destroy(photo.publicId, {
                resource_type: "image",
                invalidate: true,
            });
        }

        await galleryCollection.updateOne(
            {
                eventId: eventObjectId,
            },
            {
                $pull: {
                    photos: {
                        id: photoId,
                    },
                },
                $set: {
                    updatedAt: new Date(),
                },
            }
        );

        return NextResponse.json({
            success: true,
            message: "Event photo removed successfully.",
        });

    } catch (error) {
        console.error("Admin event gallery DELETE error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to remove this event photo.",
            },
            { status: 500 }
        );
    }
}

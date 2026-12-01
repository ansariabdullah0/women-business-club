
import { NextResponse } from "next/server";
import { ObjectId, GridFSBucket } from "mongodb";
import { Readable } from "stream";
import clientPromise from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

// GET: Fetch publicly permitted images of verified businesses
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const imageId = searchParams.get("id");

        if (!imageId || !ObjectId.isValid(imageId)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid image ID."
                },
                { status: 400 }
            );
        }

        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const bucket = new GridFSBucket(db, {
            bucketName: "profileImages"
        });

        const objectId = new ObjectId(imageId);

        // Find the image in GridFS
        const file = await db
            .collection("profileImages.files")
            .findOne({
                _id: objectId
            });

        if (!file || !file.metadata?.memberId) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Image not found."
                },
                { status: 404 }
            );
        }

        const memberId = file.metadata.memberId;

        // Allow only images belonging to active, paid and verified businesses
        // The image must also be saved in the member's own profile.
        const member = await db.collection("members").findOne({
            _id: memberId,
            role: "member",

            accountStatus: "active",
            membershipStatus: "active",
            paymentStatus: "paid",

            businessVerificationStatus: "Verified",

            businessName: {
                $exists: true,
                $nin: ["", null]
            },

            "privacy.showBusiness": {
                $ne: false
            },

            $or: [
                { profilePhotoId: imageId },
                { galleryImageIds: imageId }
            ]
        });

        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This business image is not publicly available."
                },
                { status: 404 }
            );
        }

        // Allow only uploaded profile photos and gallery images
        if (
            !["profilePhoto", "gallery"].includes(
                file.metadata.type
            )
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid image type."
                },
                { status: 400 }
            );
        }

        const contentType =
            file.metadata.contentType || "application/octet-stream";

        if (!ALLOWED_TYPES.includes(contentType)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unsupported image format."
                },
                { status: 415 }
            );
        }

        // Download image from GridFS
        const downloadStream = bucket.openDownloadStream(objectId);

        return new Response(
            Readable.toWeb(downloadStream),
            {
                headers: {
                    "Content-Type": contentType,
                    "Cache-Control": "private, no-store",
                    "X-Content-Type-Options": "nosniff"
                }
            }
        );

    } catch (error) {
        console.error("Public Directory Image Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch business image."
            },
            { status: 500 }
        );
    }
}

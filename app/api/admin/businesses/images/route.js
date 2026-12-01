
import { NextResponse } from "next/server";
import { ObjectId, GridFSBucket } from "mongodb";
import { Readable } from "node:stream";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET: Admin-only access to business profile and gallery images
export async function GET(request) {
    let downloadStream;

    try {
        // Only admin can view these images
        const session = await getAuthenticatedSession();

        if (!session || session.role !== "admin") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized access."
                },
                { status: 401 }
            );
        }

        // Get image ID from URL
        const { searchParams } = new URL(request.url);
        const imageId = searchParams.get("id");

        if (!imageId || !/^[a-fA-F0-9]{24}$/.test(imageId)) {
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

        const fileId = new ObjectId(imageId);

        // Find image in GridFS
        const files = await bucket
            .find({ _id: fileId })
            .limit(1)
            .toArray();

        if (!files.length) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Image not found."
                },
                { status: 404 }
            );
        }

        const file = files[0];
        const metadata = file.metadata || {};

        // Allow only profile and gallery images
        if (
            !["profilePhoto", "gallery"].includes(metadata.type)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid business image."
                },
                { status: 403 }
            );
        }

        // Get the owner ID stored in GridFS metadata
        const ownerId = metadata.memberId;

        let memberObjectId = null;

        if (ownerId instanceof ObjectId) {
            memberObjectId = ownerId;
        } else if (
            typeof ownerId === "string" &&
            /^[a-fA-F0-9]{24}$/.test(ownerId)
        ) {
            memberObjectId = new ObjectId(ownerId);
        }

        if (!memberObjectId) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid image owner."
                },
                { status: 400 }
            );
        }

        // Find the business owner
        const member = await db.collection("members").findOne({
            _id: memberObjectId,
            role: "member",
            businessName: {
                $exists: true,
                $nin: ["", null]
            }
        });

        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Business owner not found."
                },
                { status: 404 }
            );
        }

        // Ensure this image is still linked to the member profile
        const isProfilePhoto =
            member.profilePhotoId?.toString() === imageId;

        const isGalleryImage =
            Array.isArray(member.galleryImageIds) &&
            member.galleryImageIds.some(
                (id) => id?.toString() === imageId
            );

        if (!isProfilePhoto && !isGalleryImage) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This image is not linked to the business profile."
                },
                { status: 403 }
            );
        }

        // Allow only safe image formats
        const allowedContentTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        const contentType = String(
            metadata.contentType || file.contentType || ""
        ).toLowerCase();

        if (!allowedContentTypes.includes(contentType)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unsupported image format."
                },
                { status: 415 }
            );
        }

        // Stream image from GridFS
        downloadStream = bucket.openDownloadStream(fileId);

        const responseStream = Readable.toWeb(downloadStream);

        return new Response(responseStream, {
            status: 200,
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
                "Content-Disposition": "inline"
            }
        });

    } catch (error) {
        console.error("Admin business image GET error:", error);

        if (downloadStream) {
            downloadStream.destroy();
        }

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load business image."
            },
            { status: 500 }
        );
    }
}

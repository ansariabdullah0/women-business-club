
import { NextResponse } from "next/server";
import { ObjectId, GridFSBucket } from "mongodb";
import { Readable } from "stream";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

// POST: Upload profile photo or gallery images
export async function POST(request) {
    try {
        // 1. Check login
        const session = await getAuthenticatedSession();

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Please login first." },
                { status: 401 }
            );
        }

        if (
            session.role !== "member" ||
            !ObjectId.isValid(session.memberId)
        ) {
            return NextResponse.json(
                { success: false, message: "Access denied." },
                { status: 403 }
            );
        }

        // 2. Get uploaded files
        const formData = await request.formData();

        const type = formData.get("type");
        const files = formData.getAll("files");

        if (!["profilePhoto", "gallery"].includes(type)) {
            return NextResponse.json(
                { success: false, message: "Invalid image type." },
                { status: 400 }
            );
        }

        if (
            files.length === 0 ||
            files.some((file) => typeof file === "string" || !file.size)
        ) {
            return NextResponse.json(
                { success: false, message: "Please select image files." },
                { status: 400 }
            );
        }

        if (type === "profilePhoto" && files.length !== 1) {
            return NextResponse.json(
                { success: false, message: "Select only one profile photo." },
                { status: 400 }
            );
        }

        if (type === "gallery" && files.length > 8) {
            return NextResponse.json(
                { success: false, message: "Maximum 8 gallery images allowed." },
                { status: 400 }
            );
        }

        // 3. Validate all files before uploading
        for (const file of files) {
            if (!ALLOWED_TYPES.includes(file.type)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Only JPG, PNG and WEBP images are allowed."
                    },
                    { status: 400 }
                );
            }

            if (file.size > MAX_FILE_SIZE) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Each image must be smaller than 5 MB."
                    },
                    { status: 400 }
                );
            }
        }

        // 4. Connect MongoDB
        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const bucket = new GridFSBucket(db, {
            bucketName: "profileImages"
        });

        const uploadedImages = [];

        // 5. Upload images to GridFS
        for (const file of files) {
            const buffer = Buffer.from(await file.arrayBuffer());

            const safeName = file.name.replace(
                /[^a-zA-Z0-9._-]/g,
                "_"
            );

            const uploadStream = bucket.openUploadStream(
                safeName,
                {
                    metadata: {
                        memberId: new ObjectId(session.memberId),
                        type,
                        contentType: file.type,
                        uploadedAt: new Date()
                    }
                }
            );

            await new Promise((resolve, reject) => {
                uploadStream.on("finish", resolve);
                uploadStream.on("error", reject);

                Readable.from(buffer).pipe(uploadStream);
            });

            uploadedImages.push({
                id: uploadStream.id.toString(),
                filename: safeName,
                type
            });
        }

        // 6. Save image IDs in member document
        const memberId = new ObjectId(session.memberId);

        if (type === "profilePhoto") {
            await db.collection("members").updateOne(
                {
                    _id: memberId,
                    role: "member"
                },
                {
                    $set: {
                        profilePhotoId: uploadedImages[0].id,
                        updatedAt: new Date()
                    }
                }
            );
        } else {
            await db.collection("members").updateOne(
                {
                    _id: memberId,
                    role: "member"
                },
                {
                    $addToSet: {
                        galleryImageIds: {
                            $each: uploadedImages.map(
                                (image) => image.id
                            )
                        }
                    },
                    $set: {
                        updatedAt: new Date()
                    }
                }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Images uploaded successfully.",
            images: uploadedImages
        });

    } catch (error) {
        console.error("Image Upload Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to upload images."
            },
            { status: 500 }
        );
    }
}


// GET: Fetch a member's uploaded image
export async function GET(request) {
    try {
        // 1. Check login
        const session = await getAuthenticatedSession();

        if (
            !session ||
            session.role !== "member" ||
            !ObjectId.isValid(session.memberId)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login first."
                },
                { status: 401 }
            );
        }

        // 2. Get image ID from URL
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

        // 3. Connect MongoDB
        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const bucket = new GridFSBucket(db, {
            bucketName: "profileImages"
        });

        // 4. Check image belongs to logged-in member
        const file = await db
            .collection("profileImages.files")
            .findOne({
                _id: new ObjectId(imageId),
                "metadata.memberId": new ObjectId(session.memberId)
            });

        if (!file) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Image not found."
                },
                { status: 404 }
            );
        }

        // 5. Download image
        const downloadStream = bucket.openDownloadStream(
            new ObjectId(imageId)
        );

        const contentType =
            file.metadata?.contentType || "application/octet-stream";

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
        console.error("Image Fetch Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch image."
            },
            { status: 500 }
        );
    }
}

import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
]);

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

export async function POST(request) {
    try {
        const session = await getAuthenticatedSession();

        if (!session || session.role !== "admin") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        if (
            !process.env.CLOUDINARY_CLOUD_NAME ||
            !process.env.CLOUDINARY_API_KEY ||
            !process.env.CLOUDINARY_API_SECRET
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Cloudinary is not configured on the server.",
                },
                { status: 500 }
            );
        }

        const formData = await request.formData();
        const file = formData.get("image");

        if (!file || typeof file.arrayBuffer !== "function") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please select an image to upload.",
                },
                { status: 400 }
            );
        }

        if (!ALLOWED_TYPES.has(file.type)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only JPG, PNG, and WEBP images are allowed.",
                },
                { status: 400 }
            );
        }

        if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Image size must be between 1 byte and 5 MB.",
                },
                { status: 400 }
            );
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        if (!isAllowedImageSignature(buffer, file.type)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "The selected file is not a valid supported image.",
                },
                { status: 400 }
            );
        }

        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "women-business-club/events",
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

        return NextResponse.json({
            success: true,
            message: "Event image uploaded successfully.",
            imageUrl: uploadResult.secure_url,
            publicId: uploadResult.public_id,
        });
    } catch (error) {
        console.error("Admin event image upload error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to upload event image.",
            },
            { status: 500 }
        );
    }
}

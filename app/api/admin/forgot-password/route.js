
import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import clientPromise from "@/lib/mongodb";
import { sendPasswordResetEmail } from "@/lib/password-reset-email";

export const runtime = "nodejs";

const RESET_EXPIRY = 15 * 60 * 1000;
const REQUEST_COOLDOWN = 60 * 1000;

export async function POST(request) {
    try {
        // 1. Get and validate email
        const data = await request.json();

        const email =
            typeof data?.email === "string"
                ? data.email.trim().toLowerCase()
                : "";

        if (
            !email ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter a valid email address.",
                },
                { status: 400 }
            );
        }

        const successMessage =
            "Your request has been received. Please check your email for further instructions.";

        // 2. Validate APP_URL
        const appUrl = process.env.APP_URL;

        if (!appUrl) {
            throw new Error("APP_URL is not configured.");
        }

        const baseUrl = new URL(appUrl);

        if (
            !["http:", "https:"].includes(baseUrl.protocol) ||
            (process.env.NODE_ENV === "production" &&
                baseUrl.protocol !== "https:")
        ) {
            throw new Error("APP_URL must use HTTPS in production.");
        }

        // 3. Connect MongoDB
        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const admins = db.collection("admins");

        // 4. Find active admin by registered email
        const admin = await admins.findOne(
            {
                email,
                role: "admin",
                status: "active",
            },
            {
                projection: {
                    _id: 1,
                    email: 1,
                    fullName: 1,
                    name: 1,
                    passwordResetRequestedAt: 1,
                },
            }
        );

        // 5. Email does not exist in active admin records
        if (!admin) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This email address does not exist in our admin records.",
                },
                { status: 404 }
            );
        }

        const now = new Date();

        const cooldownTime = new Date(
            now.getTime() - REQUEST_COOLDOWN
        );

        // 6. Generate secure random reset token
        const rawToken = randomBytes(32).toString("hex");

        // Store only token hash in database
        const tokenHash = createHash("sha256")
            .update(rawToken)
            .digest("hex");

        // 7. Save token and expiry with 60-second cooldown
        const updateResult = await admins.updateOne(
            {
                _id: admin._id,
                role: "admin",
                status: "active",
                $or: [
                    {
                        passwordResetRequestedAt: {
                            $exists: false,
                        },
                    },
                    {
                        passwordResetRequestedAt: {
                            $lte: cooldownTime,
                        },
                    },
                ],
            },
            {
                $set: {
                    passwordResetTokenHash: tokenHash,
                    passwordResetTokenExpiresAt: new Date(
                        now.getTime() + RESET_EXPIRY
                    ),
                    passwordResetRequestedAt: now,
                },
            }
        );

        // 8. Prevent repeated reset requests
        if (updateResult.modifiedCount !== 1) {
            return NextResponse.json({
                success: true,
                message: successMessage,
            });
        }

        // 9. Generate admin reset URL
        const resetUrl = new URL(
            "/admin/reset-password",
            baseUrl
        );

        resetUrl.searchParams.set("token", rawToken);

        // 10. Send password reset email
        try {
            await sendPasswordResetEmail({
                to: admin.email,
                resetUrl: resetUrl.toString(),
                memberName:
                    admin.fullName || admin.name || "Admin",
            });

        } catch (emailError) {
            // Remove reset token if email delivery fails
            await admins.updateOne(
                {
                    _id: admin._id,
                    passwordResetTokenHash: tokenHash,
                },
                {
                    $unset: {
                        passwordResetTokenHash: "",
                        passwordResetTokenExpiresAt: "",
                        passwordResetRequestedAt: "",
                    },
                }
            );

            console.error(
                "Admin password reset email failed:",
                emailError
            );

            return NextResponse.json(
                {
                    success: false,
                    message: "Unable to send password reset email. Please try again later.",
                },
                { status: 502 }
            );
        }

        // 11. Return success response
        return NextResponse.json({
            success: true,
            message: successMessage,
        });

    } catch (error) {
        console.error("Admin Forgot Password API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to process your request. Please try again.",
            },
            { status: 500 }
        );
    }
}

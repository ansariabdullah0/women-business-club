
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

        const members = db.collection("members");

        // 4. Find registered member
        const member = await members.findOne(
            {
                email,
                role: "member",
            },
            {
                projection: {
                    _id: 1,
                    email: 1,
                    fullName: 1,
                    passwordResetRequestedAt: 1,
                },
            }
        );

        // 5. Email does not exist
        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This email address does not exist in our member records.",
                },
                { status: 404 }
            );
        }

        const now = new Date();

        const cooldownTime = new Date(
            now.getTime() - REQUEST_COOLDOWN
        );

        // 6. Generate secure random token
        const rawToken = randomBytes(32).toString("hex");

        // Store only token hash
        const tokenHash = createHash("sha256")
            .update(rawToken)
            .digest("hex");

        // 7. Save token and expiry
        const updateResult = await members.updateOne(
            {
                _id: member._id,
                role: "member",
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

        // 8. Check 60-second cooldown
        if (updateResult.modifiedCount !== 1) {
            return NextResponse.json({
                success: true,
                message: successMessage,
            });
        }

        // 9. Generate member reset URL
        const resetUrl = new URL(
            "/reset-password",
            baseUrl
        );

        resetUrl.searchParams.set("token", rawToken);

        // 10. Send password reset email
        try {
            await sendPasswordResetEmail({
                to: member.email,
                resetUrl: resetUrl.toString(),
                memberName: member.fullName || "Member",
            });

        } catch (emailError) {
            // Remove reset information if email fails
            await members.updateOne(
                {
                    _id: member._id,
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
                "Member password reset email failed:",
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

        // 11. Return success
        return NextResponse.json({
            success: true,
            message: successMessage,
        });

    } catch (error) {
        console.error("Member Forgot Password API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to process your request. Please try again.",
            },
            { status: 500 }
        );
    }
}

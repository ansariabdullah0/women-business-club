
import { NextResponse } from "next/server";
import { createHash } from "crypto";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

export async function POST(request) {
    try {
        const data = await request.json();

        const { token, newPassword, confirmPassword } = data;

        // Validate reset token
        if (
            typeof token !== "string" ||
            !/^[a-f0-9]{64}$/i.test(token)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid or expired password reset link.",
                },
                { status: 400 }
            );
        }

        // Validate passwords
        if (
            typeof newPassword !== "string" ||
            typeof confirmPassword !== "string" ||
            !newPassword ||
            !confirmPassword
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter and confirm your new password.",
                },
                { status: 400 }
            );
        }

        if (newPassword.length < 8) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Password must contain at least 8 characters.",
                },
                { status: 400 }
            );
        }

        // bcrypt supports a maximum of 72 UTF-8 bytes.
        if (Buffer.byteLength(newPassword, "utf8") > 72) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Password is too long. Maximum allowed size is 72 bytes.",
                },
                { status: 400 }
            );
        }

        if (newPassword !== confirmPassword) {
            return NextResponse.json(
                {
                    success: false,
                    message: "New password and confirm password do not match.",
                },
                { status: 400 }
            );
        }

        // Hash the received reset token.
        const tokenHash = createHash("sha256")
            .update(token)
            .digest("hex");

        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const members = db.collection("members");

        // Hash the new password.
        const hashedPassword = await bcrypt.hash(
            newPassword,
            12
        );

        const now = new Date();

        // Verify and consume the reset token atomically.
        const result = await members.updateOne(
            {
                role: "member",
                passwordResetTokenHash: tokenHash,
                passwordResetTokenExpiresAt: {
                    $gt: now,
                },
            },
            {
                $set: {
                    password: hashedPassword,
                    passwordChangedAt: now,
                    updatedAt: now,
                },

                // Increment session version to invalidate old sessions.
                $inc: {
                    sessionVersion: 1,
                },

                // A reset token can only be used once.
                $unset: {
                    passwordResetTokenHash: "",
                    passwordResetTokenExpiresAt: "",
                    passwordResetRequestedAt: "",
                },
            }
        );

        if (result.modifiedCount !== 1) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This password reset link is invalid or expired. Please request a new link.",
                },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Your password has been reset successfully. Please login with your new password.",
        });

    } catch (error) {
        console.error("Reset Password API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to reset your password. Please try again.",
            },
            { status: 500 }
        );
    }
}

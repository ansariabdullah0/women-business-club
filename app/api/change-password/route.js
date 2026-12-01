
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request) {
    try {
        // Verify logged-in member session
        const session = await getAuthenticatedSession();

        if (!session || session.role !== "member") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login to change your password.",
                },
                { status: 401 }
            );
        }

        if (!ObjectId.isValid(session.memberId)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid member session.",
                },
                { status: 401 }
            );
        }

        const data = await request.json();

        const {
            currentPassword,
            newPassword,
            confirmPassword,
        } = data;

        // Validate required fields
        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            typeof confirmPassword !== "string" ||
            !currentPassword ||
            !newPassword ||
            !confirmPassword
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please fill all password fields.",
                },
                { status: 400 }
            );
        }

        // Minimum password length
        if (newPassword.length < 8) {
            return NextResponse.json(
                {
                    success: false,
                    message: "New password must contain at least 8 characters.",
                },
                { status: 400 }
            );
        }

        // bcrypt maximum password size
        if (Buffer.byteLength(newPassword, "utf8") > 72) {
            return NextResponse.json(
                {
                    success: false,
                    message: "New password is too long. Please use a shorter password.",
                },
                { status: 400 }
            );
        }

        // Confirm password validation
        if (newPassword !== confirmPassword) {
            return NextResponse.json(
                {
                    success: false,
                    message: "New password and confirm password do not match.",
                },
                { status: 400 }
            );
        }

        // Connect MongoDB
        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const members = db.collection("members");

        // Find the logged-in member
        const member = await members.findOne(
            {
                _id: new ObjectId(session.memberId),
                role: "member",
            },
            {
                projection: {
                    password: 1,
                    sessionVersion: 1,
                },
            }
        );

        if (!member || !member.password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member account not found.",
                },
                { status: 404 }
            );
        }

        // Verify current password
        const currentPasswordMatch = await bcrypt.compare(
            currentPassword,
            member.password
        );

        if (!currentPasswordMatch) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your current password is incorrect.",
                },
                { status: 400 }
            );
        }

        // Prevent reusing the current password
        const samePassword = await bcrypt.compare(
            newPassword,
            member.password
        );

        if (samePassword) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your new password must be different from your current password.",
                },
                { status: 400 }
            );
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(
            newPassword,
            12
        );

        const currentVersion =
            Number.isSafeInteger(member.sessionVersion) &&
                member.sessionVersion >= 0
                ? member.sessionVersion
                : 0;

        const now = new Date();

        // Update password and invalidate previous sessions atomically
        const updateResult = await members.updateOne(
            {
                _id: member._id,
                role: "member",
                password: member.password,
            },
            {
                $set: {
                    password: hashedPassword,
                    sessionVersion: currentVersion + 1,
                    passwordChangedAt: now,
                    updatedAt: now,
                },
            }
        );

        if (updateResult.modifiedCount !== 1) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your password could not be updated. Please try again.",
                },
                { status: 409 }
            );
        }

        // Clear the current login cookie
        const response = NextResponse.json({
            success: true,
            message: "Password changed successfully. Please login again with your new password.",
        });

        response.cookies.set("wbc_session", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 0,
        });

        return response;

    } catch (error) {
        console.error("Member Change Password API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong while changing your password. Please try again.",
            },
            { status: 500 }
        );
    }
}

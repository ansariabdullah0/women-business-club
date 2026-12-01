
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request) {
    try {
        // 1. Verify authenticated admin session
        const session = await getAuthenticatedSession();

        if (!session || session.role !== "admin") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login as admin to change your password.",
                },
                { status: 401 }
            );
        }

        const adminId = session.adminId || session.memberId;

        if (
            !ObjectId.isValid(adminId) ||
            adminId !== session.memberId
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid admin session.",
                },
                { status: 401 }
            );
        }

        // 2. Read request data
        const data = await request.json();

        const {
            currentPassword,
            newPassword,
            confirmPassword,
        } = data;

        // 3. Validate required fields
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

        // 4. Validate new password length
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

        // 5. Confirm password validation
        if (newPassword !== confirmPassword) {
            return NextResponse.json(
                {
                    success: false,
                    message: "New password and confirm password do not match.",
                },
                { status: 400 }
            );
        }

        // 6. Connect MongoDB
        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const admins = db.collection("admins");

        // 7. Find active admin account
        const admin = await admins.findOne(
            {
                _id: new ObjectId(adminId),
                role: "admin",
                status: "active",
            },
            {
                projection: {
                    password: 1,
                    sessionVersion: 1,
                },
            }
        );

        if (!admin || !admin.password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin account not found.",
                },
                { status: 404 }
            );
        }

        // 8. Verify current password
        const currentPasswordMatch = await bcrypt.compare(
            currentPassword,
            admin.password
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

        // 9. Prevent reusing current password
        const samePassword = await bcrypt.compare(
            newPassword,
            admin.password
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

        // 10. Hash new password
        const hashedPassword = await bcrypt.hash(
            newPassword,
            12
        );

        const now = new Date();

        // 11. Prepare current session version
        const currentVersion =
            Number.isSafeInteger(admin.sessionVersion) &&
                admin.sessionVersion >= 0
                ? admin.sessionVersion
                : 0;

        // 12. Match existing password and session version
        // This prevents concurrent password changes from overwriting each other.
        const updateFilter = {
            _id: admin._id,
            role: "admin",
            status: "active",
            password: admin.password,
        };

        if (
            Number.isSafeInteger(admin.sessionVersion) &&
            admin.sessionVersion >= 0
        ) {
            updateFilter.sessionVersion = admin.sessionVersion;
        } else if (admin.sessionVersion === undefined) {
            updateFilter.sessionVersion = {
                $exists: false,
            };
        } else {
            // Handles null or other legacy values safely.
            updateFilter.sessionVersion = admin.sessionVersion;
        }

        // 13. Update password and invalidate old sessions
        const updateResult = await admins.updateOne(
            updateFilter,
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

        // 14. Clear current admin login cookie
        const response = NextResponse.json({
            success: true,
            message: "Admin password changed successfully. Please login again with your new password.",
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
        console.error("Admin Change Password API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong while changing the admin password. Please try again.",
            },
            { status: 500 }
        );
    }
}


import { NextResponse } from "next/server";
import { createHmac } from "crypto";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

export async function POST(request) {
    try {
        const { email, password } = await request.json();

        if (!email?.trim() || !password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email and password are required.",
                },
                { status: 400 }
            );
        }

        const secret = process.env.SESSION_SECRET;

        if (!secret || secret.length < 32) {
            throw new Error("SESSION_SECRET is missing or invalid.");
        }

        const client = await clientPromise;
        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const members = db.collection("members");
        const normalizedEmail = email.trim().toLowerCase();

        const member = await members.findOne({
            email: normalizedEmail,
            role: "member",
        });

        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email or password.",
                },
                { status: 401 }
            );
        }

        const passwordMatch = await bcrypt.compare(
            password,
            member.password
        );

        if (!passwordMatch) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email or password.",
                },
                { status: 401 }
            );
        }

        // Check whether the account is suspended
        if (
            String(member.accountStatus || "").toLowerCase() === "suspended"
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your account has been suspended. Please contact the club administration.",
                },
                { status: 403 }
            );
        }

        // Check payment and membership activation
        const accountStatus = String(
            member.accountStatus || ""
        ).toLowerCase();

        const membershipStatus = String(
            member.membershipStatus || ""
        ).toLowerCase();

        const paymentStatus = String(
            member.paymentStatus || ""
        ).toLowerCase();

        if (
            accountStatus !== "active" ||
            membershipStatus !== "active" ||
            paymentStatus !== "paid"
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your membership is not active yet. Please complete your registration payment first.",
                    paymentRequired: true,
                },
                { status: 403 }
            );
        }

        // Read the current session version.
        const sessionVersion =
            Number.isSafeInteger(member.sessionVersion) &&
                member.sessionVersion >= 0
                ? member.sessionVersion
                : 0;

        // Create login session only for paid and active members
        const sessionData = {
            memberId: member._id.toString(),
            role: member.role,
            sessionVersion,
            exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60),
        };

        const payload = Buffer.from(
            JSON.stringify(sessionData)
        ).toString("base64url");

        const signature = createHmac("sha256", secret)
            .update(payload)
            .digest("base64url");

        const sessionToken = `${payload}.${signature}`;

        const response = NextResponse.json({
            success: true,
            message: "Login successful.",
            member: {
                id: member._id.toString(),
                fullName: member.fullName,
                email: member.email,
                role: member.role,
                accountStatus: member.accountStatus,
                membershipStatus: member.membershipStatus,
                paymentStatus: member.paymentStatus,
                membershipPlan: member.membershipPlan || "",
            },
        });

        response.cookies.set("wbc_session", sessionToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60,
        });

        return response;

    } catch (error) {
        console.error("Login API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong during login.",
            },
            { status: 500 }
        );
    }
}

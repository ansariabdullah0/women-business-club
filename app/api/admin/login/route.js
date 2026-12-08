
import { NextResponse } from "next/server";
import { createHmac } from "crypto";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";

export const runtime = "nodejs";

export async function POST(request) {
    try {
        const data = await request.json();

        const email =
            typeof data.email === "string"
                ? data.email.trim().toLowerCase()
                : "";

        const password =
            typeof data.password === "string"
                ? data.password
                : "";

        if (!email || !password) {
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

        const admins = db.collection("admins");

        const adminByEmail = await admins.findOne(
            { email },
            {
                projection: {
                    role: 1,
                    status: 1,
                },
            }
        );

        let mongoHost = "unavailable";

        try {
            mongoHost = new URL(process.env.MONGODB_URI).host;
        } catch { }

        const adminById = await admins.findOne(
            {
                _id: new ObjectId("6b014acacc30b915dbe3b92a"),
            },
            {
                projection: {
                    email: 1,
                    role: 1,
                    status: 1,
                },
            }
        );

        console.log("WBC_ADMIN_LOGIN_DIAGNOSTIC", {
            databaseName: db.databaseName,
            mongoHost,
            emailExists: Boolean(adminByEmail),
            role: adminByEmail?.role ?? null,
            status: adminByEmail?.status ?? null,
            idExists: Boolean(adminById),
            idEmailMatchesLogin: adminById?.email === email,
            idRole: adminById?.role ?? null,
            idStatus: adminById?.status ?? null,
        });

        // Find active admin
        const admin = await admins.findOne({
            email,
            role: "admin",
            status: "active",
        });

        if (!admin || !admin.password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email or password.",
                },
                { status: 401 }
            );
        }

        // Verify password
        const passwordMatch = await bcrypt.compare(
            password,
            admin.password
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

        const sessionVersion =
            Number.isSafeInteger(admin.sessionVersion) &&
                admin.sessionVersion >= 0
                ? admin.sessionVersion
                : 0;

        const sessionData = {
            memberId: admin._id.toString(),
            adminId: admin._id.toString(),
            role: "admin",
            sessionVersion,
            exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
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
            message: "Admin login successful.",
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
        console.error("Admin Login API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong during admin login.",
            },
            { status: 500 }
        );
    }
}

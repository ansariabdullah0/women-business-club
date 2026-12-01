
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { createHmac } from "crypto";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";

const validPlans = ["Starter", "Growth", "Premium"];

export async function POST(request) {
    try {
        const data = await request.json();

        const {
            fullName,
            email,
            mobile,
            city,
            address,
            businessName,
            category,
            otherCategory,
            description,
            website,
            instagram,
            membershipPlan,
            password,
            termsAccepted,
            privacyAccepted,
        } = data;

        if (
            !fullName?.trim() ||
            !email?.trim() ||
            !mobile?.trim() ||
            !city?.trim() ||
            !address?.trim() ||
            !businessName?.trim() ||
            !category?.trim() ||
            !description?.trim() ||
            !membershipPlan ||
            !password
        ) {
            return NextResponse.json(
                { success: false, message: "Please fill all required fields." },
                { status: 400 }
            );
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedMobile = mobile.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {
            return NextResponse.json(
                { success: false, message: "Please enter a valid email." },
                { status: 400 }
            );
        }

        if (password.length < 8) {
            return NextResponse.json(
                { success: false, message: "Password must contain at least 8 characters." },
                { status: 400 }
            );
        }

        if (!validPlans.includes(membershipPlan)) {
            return NextResponse.json(
                { success: false, message: "Invalid membership plan." },
                { status: 400 }
            );
        }

        if (category === "Other" && !otherCategory?.trim()) {
            return NextResponse.json(
                { success: false, message: "Please enter your business category." },
                { status: 400 }
            );
        }

        if (termsAccepted !== true || privacyAccepted !== true) {
            return NextResponse.json(
                { success: false, message: "Please accept Terms and Privacy Policy." },
                { status: 400 }
            );
        }

        // Payment session requires a secure secret.
        const secret = process.env.SESSION_SECRET;

        if (!secret || secret.length < 32) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Server security configuration is missing. Please contact support.",
                },
                { status: 500 }
            );
        }

        const client = await clientPromise;
        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const members = db.collection("members");

        await members.createIndex(
            { email: 1 },
            { unique: true }
        );

        await members.createIndex(
            { mobile: 1 },
            { unique: true }
        );

        await members.createIndex(
            { memberCode: 1 },
            {
                unique: true,
                partialFilterExpression: {
                    memberCode: { $type: "string" }
                }
            }
        );

        const existingMember = await members.findOne({
            $or: [
                { email: normalizedEmail },
                { mobile: normalizedMobile },
            ],
        });

        if (existingMember) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email or mobile number is already registered.",
                },
                { status: 409 }
            );
        }

        // Generate unique Member ID.
        let memberObjectId;
        let memberCode;
        let codeAvailable = false;

        for (let attempt = 0; attempt < 5; attempt++) {
            memberObjectId = new ObjectId();

            memberCode =
                `WBC${memberObjectId.toString().slice(-8).toUpperCase()}`;

            const existingCode = await members.findOne(
                { memberCode },
                { projection: { _id: 1 } }
            );

            if (!existingCode) {
                codeAvailable = true;
                break;
            }
        }

        if (!codeAvailable) {
            throw new Error("Unable to generate a unique Member ID.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newMember = {
            _id: memberObjectId,
            memberCode,

            fullName: fullName.trim(),
            email: normalizedEmail,
            mobile: normalizedMobile,
            city: city.trim(),
            address: address.trim(),
            businessName: businessName.trim(),
            category: category.trim(),

            otherCategory:
                category === "Other" ? otherCategory.trim() : "",

            description: description.trim(),
            website: website?.trim() || "",
            instagram: instagram?.trim() || "",

            membershipPlan,
            password: hashedPassword,

            role: "member",
            accountStatus: "pending_payment",
            membershipStatus: "pending_payment",
            paymentStatus: "pending",

            termsAccepted: true,
            privacyAccepted: true,

            createdAt: new Date(),
            updatedAt: new Date(),
        };

        await members.insertOne(newMember);

        // Create a separate temporary payment token.
        // This does NOT log the user into their account.
        const paymentSession = {
            memberId: memberObjectId.toString(),
            purpose: "payment",
            exp: Math.floor(Date.now() / 1000) + (15 * 60),
        };

        const payload = Buffer
            .from(JSON.stringify(paymentSession))
            .toString("base64url");

        const signature = createHmac("sha256", secret)
            .update(payload)
            .digest("base64url");

        const paymentToken = `${payload}.${signature}`;

        const response = NextResponse.json(
            {
                success: true,
                message: "Registration successful. Please complete your payment.",
                memberCode,
            },
            { status: 201 }
        );

        response.cookies.set("wbc_payment_session", paymentToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 15 * 60,
        });

        return response;

    } catch (error) {
        console.error("Registration API Error:", error);

        if (error.code === 11000) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email, mobile number or Member ID is already registered. Please try again.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong during registration.",
            },
            { status: 500 }
        );
    }
}

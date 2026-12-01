
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { verifyMemberQrToken } from "@/lib/member-id";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const paidStatuses = [
    "paid",
    "captured",
    "success",
    "completed",
];

// Get calendar date in Indian timezone
function getIndiaDateKey(value = new Date()) {
    // Preserve date-only database strings
    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        const check = new Date(`${value}T00:00:00.000Z`);

        if (
            !Number.isNaN(check.getTime()) &&
            check.toISOString().slice(0, 10) === value
        ) {
            return value;
        }

        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);

    const year = parts.find(
        (part) => part.type === "year"
    )?.value;

    const month = parts.find(
        (part) => part.type === "month"
    )?.value;

    const day = parts.find(
        (part) => part.type === "day"
    )?.value;

    return `${year}-${month}-${day}`;
}

// Check current membership validity
function getMembershipResult(member) {
    const accountStatus = String(
        member.accountStatus || ""
    ).toLowerCase();

    const membershipStatus = String(
        member.membershipStatus || ""
    ).toLowerCase();

    const paymentStatus = String(
        member.paymentStatus || ""
    ).toLowerCase();

    if (accountStatus !== "active") {
        return "Inactive";
    }

    if (membershipStatus === "suspended") {
        return "Suspended";
    }

    if (membershipStatus === "expired") {
        return "Expired";
    }

    if (membershipStatus !== "active") {
        return "Inactive";
    }

    if (!paidStatuses.includes(paymentStatus)) {
        return "Payment Not Verified";
    }

    const expiryValue =
        member.membershipExpiryDate ||
        member.expiryDate;

    if (!expiryValue) {
        return "Expired";
    }

    const expiryKey = getIndiaDateKey(expiryValue);
    const todayKey = getIndiaDateKey();

    if (!expiryKey || !todayKey) {
        return "Expired";
    }

    // Expiry date remains valid for the entire Indian calendar day.
    // Membership expires from the following day.
    if (expiryKey < todayKey) {
        return "Expired";
    }

    return "Valid";
}

// GET: Public QR Code verification
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const memberCode = searchParams.get("code");
        const token = searchParams.get("token");
        const versionValue = searchParams.get("v");

        // Validate Member ID format
        if (
            !memberCode ||
            !/^WBC[A-F0-9]{8}(?:[A-F0-9]{16})?$/.test(memberCode)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid verification details.",
                },
                { status: 400 }
            );
        }

        // Validate QR version
        const qrVersion = Number(versionValue);

        if (
            !Number.isSafeInteger(qrVersion) ||
            qrVersion < 1
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid QR version.",
                },
                { status: 400 }
            );
        }

        // Validate token format
        if (
            !token ||
            !/^[A-Za-z0-9_-]{43}$/.test(token)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid QR verification token.",
                },
                { status: 400 }
            );
        }

        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        // Find member using permanent Member ID
        const member = await db.collection("members").findOne(
            {
                memberCode,
                role: "member",
            },
            {
                projection: {
                    memberCode: 1,
                    fullName: 1,
                    businessName: 1,
                    membershipPlan: 1,
                    membershipStatus: 1,
                    paymentStatus: 1,
                    accountStatus: 1,
                    membershipExpiryDate: 1,
                    expiryDate: 1,
                    qrVersion: 1,
                },
            }
        );

        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member verification failed.",
                },
                { status: 404 }
            );
        }

        const storedQrVersion =
            Number.isSafeInteger(member.qrVersion) &&
                member.qrVersion > 0
                ? member.qrVersion
                : 1;

        // Verify token signature
        const tokenIsValid = verifyMemberQrToken(
            member._id.toString(),
            member.memberCode,
            storedQrVersion,
            token
        );

        if (
            !tokenIsValid ||
            qrVersion !== storedQrVersion
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid or expired QR verification token.",
                },
                { status: 403 }
            );
        }

        // Check current membership validity
        const verificationStatus =
            getMembershipResult(member);

        return NextResponse.json({
            success: true,

            verification: {
                valid: verificationStatus === "Valid",
                status: verificationStatus,
                checkedAt: new Date().toISOString(),
            },

            member: {
                memberCode: member.memberCode,
                name: member.fullName || "",
                businessName: member.businessName || "",
                plan: member.membershipPlan || "",
                expiryDate:
                    member.membershipExpiryDate ||
                    member.expiryDate ||
                    null,
            },
        });

    } catch (error) {
        console.error("QR Verification API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to verify member at this time.",
            },
            { status: 500 }
        );
    }
}

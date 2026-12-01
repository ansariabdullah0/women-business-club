
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";
import { createMemberQrToken } from "@/lib/member-id";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function toValidDate(value) {
    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

// GET: Generate Digital Member ID Card data
export async function GET() {
    try {
        // Check member login
        const session = await getAuthenticatedSession();

        if (!session || session.role !== "member") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login first."
                },
                { status: 401 }
            );
        }

        if (!ObjectId.isValid(session.memberId)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid member session."
                },
                { status: 400 }
            );
        }

        const client = await clientPromise;
        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        // Fetch only required member details
        const member = await db.collection("members").findOne(
            {
                _id: new ObjectId(session.memberId),
                role: "member"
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
                    membershipStartDate: 1,
                    membershipExpiryDate: 1,
                    startDate: 1,
                    expiryDate: 1,
                    qrVersion: 1
                }
            }
        );

        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member account not found."
                },
                { status: 404 }
            );
        }

        // Check permanent Member ID
        if (!member.memberCode) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member ID has not been assigned yet."
                },
                { status: 409 }
            );
        }

        // Verify account status
        const accountStatus = String(
            member.accountStatus || ""
        ).toLowerCase();

        if (accountStatus !== "active") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your member account is not active."
                },
                { status: 403 }
            );
        }

        // Verify membership status
        const membershipStatus = String(
            member.membershipStatus || ""
        ).toLowerCase();

        if (membershipStatus !== "active") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your membership is not active."
                },
                { status: 403 }
            );
        }

        // Verify payment
        const paymentStatus = String(
            member.paymentStatus || ""
        ).toLowerCase();

        const paidStatuses = [
            "paid",
            "captured",
            "success",
            "completed"
        ];

        if (!paidStatuses.includes(paymentStatus)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your membership payment is not verified."
                },
                { status: 403 }
            );
        }

        // Verify membership expiry
        const expiryDate = toValidDate(
            member.membershipExpiryDate || member.expiryDate
        );

        if (!expiryDate || expiryDate <= new Date()) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your membership has expired or has no valid expiry date."
                },
                { status: 403 }
            );
        }

        // Prepare stable QR version
        const qrVersion =
            Number.isSafeInteger(member.qrVersion) &&
                member.qrVersion > 0
                ? member.qrVersion
                : 1;

        // Generate secure QR token
        const qrToken = createMemberQrToken(
            member._id.toString(),
            member.memberCode,
            qrVersion
        );

        // Prepare QR verification path
        const verificationPath =
            `/verify-member?code=${encodeURIComponent(member.memberCode)}` +
            `&v=${qrVersion}` +
            `&token=${encodeURIComponent(qrToken)}`;

        return NextResponse.json({
            success: true,
            message: "Digital Member ID fetched successfully.",

            member: {
                memberCode: member.memberCode,
                name: member.fullName || "",
                businessName: member.businessName || "",
                plan: member.membershipPlan || "",
                startDate: toValidDate(
                    member.membershipStartDate || member.startDate
                )?.toISOString() || null,
                expiryDate: expiryDate.toISOString()
            },

            verificationPath
        });

    } catch (error) {
        console.error("Member ID Card API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to generate Digital Member ID."
            },
            { status: 500 }
        );
    }
}

import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export async function GET() {
    try {
        // Check login session
        const session = await getAuthenticatedSession();

        if (!session || session.role !== "member") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login first.",
                },
                { status: 401 }
            );
        }

        // Validate member ID
        if (!ObjectId.isValid(session.memberId)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid member session.",
                },
                { status: 400 }
            );
        }

        // Connect MongoDB
        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        // Find logged-in member
        const member = await db.collection("members").findOne(
            {
                _id: new ObjectId(session.memberId),
                role: "member",
            },
            {
                projection: {
                    membershipPlan: 1,
                    membershipStatus: 1,
                    paymentStatus: 1,
                    membershipAmount: 1,
                    amount: 1,
                    membershipStartDate: 1,
                    membershipExpiryDate: 1,
                    startDate: 1,
                    expiryDate: 1,
                    paymentHistory: 1,
                },
            }
        );

        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member account not found.",
                },
                { status: 404 }
            );
        }

        // Prepare payment history
        const paymentHistory = Array.isArray(member.paymentHistory)
            ? member.paymentHistory.map((payment) => ({
                  id: payment._id?.toString() || payment.id || "",
                  plan:
                      payment.plan ||
                      payment.membershipPlan ||
                      member.membershipPlan ||
                      "Membership",
                  amount: payment.amount ?? null,
                  status:
                      payment.status ||
                      payment.paymentStatus ||
                      "Unknown",
                  date:
                      payment.paidAt ||
                      payment.createdAt ||
                      payment.date ||
                      null,
                  invoiceNumber:
                      payment.invoiceNumber ||
                      payment.invoiceNo ||
                      null,
              }))
            : [];

        return NextResponse.json({
            success: true,
            membership: {
                plan: member.membershipPlan || "",
                status: member.membershipStatus || "not_activated",
                paymentStatus: member.paymentStatus || "",
                amount: member.membershipAmount ?? member.amount ?? null,

                startDate:
                    member.membershipStartDate ||
                    member.startDate ||
                    null,

                expiryDate:
                    member.membershipExpiryDate ||
                    member.expiryDate ||
                    null,

                paymentHistory,
            },
        });

    } catch (error) {
        console.error("Membership API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch membership details.",
            },
            { status: 500 }
        );
    }
}
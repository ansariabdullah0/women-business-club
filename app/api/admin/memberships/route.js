
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const membershipPlans = {
    Starter: 999,
    Growth: 1999,
    Premium: 3999,
};

// Check Admin access
async function getAdminDatabase() {
    const session = await getAuthenticatedSession();

    if (!session || session.role !== "admin") {
        return null;
    }

    const client = await clientPromise;
    const db = client.db(process.env.DB_NAME);

    return db;
}

// Format payment status safely
function formatPaymentStatus(value) {
    const status = String(value || "").toLowerCase();

    if (
        ["paid", "captured", "success", "completed"].includes(status)
    ) {
        return "Paid";
    }

    if (["failed", "rejected"].includes(status)) {
        return "Failed";
    }

    if (status === "refunded") {
        return "Refunded";
    }

    return "Pending";
}

// Format membership status
function formatMembershipStatus(value) {
    const status = String(value || "").toLowerCase();

    if (status === "active") return "Active";
    if (status === "expired") return "Expired";
    if (status === "suspended") return "Suspended";
    if (status === "cancelled") return "Cancelled";

    return "Pending Payment";
}

// Prepare membership record
function formatMembership(member) {
    const id = member._id.toString();
    const plan = member.membershipPlan || "";

    const amount =
        member.membershipAmount ??
        member.amount ??
        membershipPlans[plan] ??
        null;

    const paymentHistory = Array.isArray(member.paymentHistory)
        ? member.paymentHistory.map((payment) => ({
            id: payment._id?.toString() || payment.id || "",
            plan:
                payment.plan ||
                payment.membershipPlan ||
                plan,
            amount: payment.amount ?? null,
            status: formatPaymentStatus(
                payment.status || payment.paymentStatus
            ),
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

    return {
        id,
        memberCode:
            member.memberCode ||
            `WBC${id.slice(-8).toUpperCase()}`,

        name: member.fullName || "",
        email: member.email || "",
        phone: member.mobile || "",

        plan,
        amount,

        paymentStatus: formatPaymentStatus(
            member.paymentStatus
        ),

        membershipStatus: formatMembershipStatus(
            member.membershipStatus
        ),

        accountStatus: member.accountStatus || "pending_payment",

        startDate:
            member.membershipStartDate ||
            member.startDate ||
            null,

        expiryDate:
            member.membershipExpiryDate ||
            member.expiryDate ||
            null,

        registrationDate: member.createdAt || null,

        paymentHistory,
    };
}

// GET: Fetch real membership records
export async function GET() {
    try {
        const db = await getAdminDatabase();

        if (!db) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        const members = await db.collection("members")
            .find(
                { role: "member" },
                {
                    projection: {
                        password: 0,
                    },
                }
            )
            .sort({ createdAt: -1 })
            .limit(1000)
            .toArray();

        const memberships = members.map(formatMembership);

        const paidCount = memberships.filter(
            (item) => item.paymentStatus === "Paid"
        ).length;

        const pendingCount = memberships.filter(
            (item) => item.paymentStatus === "Pending"
        ).length;

        const failedCount = memberships.filter(
            (item) => item.paymentStatus === "Failed"
        ).length;

        const totalRevenue = memberships
            .filter((item) => item.paymentStatus === "Paid")
            .reduce(
                (total, item) => total + Number(item.amount || 0),
                0
            );

        return NextResponse.json({
            success: true,

            memberships,

            plans: Object.entries(membershipPlans).map(
                ([name, price]) => ({
                    name,
                    price,
                })
            ),

            summary: {
                totalMembers: memberships.length,
                paidCount,
                pendingCount,
                failedCount,
                totalRevenue,
            },
        });

    } catch (error) {
        console.error("Admin memberships GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load membership records.",
            },
            { status: 500 }
        );
    }
}

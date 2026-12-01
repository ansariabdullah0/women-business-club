
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

// Convert database status into display status
function getDisplayStatus(accountStatus) {
    const status = String(accountStatus || "").toLowerCase();

    if (status === "active") {
        return "Active";
    }

    if (status === "suspended") {
        return "Suspended";
    }

    return "Pending";
}

// Format member details safely
function formatMember(member) {
    const id = member._id.toString();

    return {
        id,

        // Display ID derived from MongoDB ID if no member code exists
        memberCode:
            member.memberCode ||
            `WBC${id.slice(-8).toUpperCase()}`,

        name: member.fullName || "",
        email: member.email || "",
        phone: member.mobile || "",

        business: member.businessName || "",
        category:
            member.category === "Other" && member.otherCategory
                ? member.otherCategory
                : member.category || "",

        plan: member.membershipPlan || "",
        city: member.city || "",
        address: member.address || "",

        description: member.description || "",
        website: member.website || "",
        instagram: member.instagram || "",

        status: getDisplayStatus(member.accountStatus),

        accountStatus: member.accountStatus || "pending_payment",
        membershipStatus:
            member.membershipStatus || "pending_payment",

        createdAt: member.createdAt || null,
    };
}

// GET: Fetch registered members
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

        const formattedMembers = members.map(formatMember);

        return NextResponse.json({
            success: true,
            members: formattedMembers,
            total: formattedMembers.length,
        });

    } catch (error) {
        console.error("Admin members GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load members.",
            },
            { status: 500 }
        );
    }
}

// PATCH: Approve, suspend or reactivate a member account
export async function PATCH(request) {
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

        const body = await request.json();

        const memberId = String(body.memberId || body.id || "");
        const requestedStatus = String(body.status || "");

        if (!ObjectId.isValid(memberId)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid member ID.",
                },
                { status: 400 }
            );
        }

        if (!["Active", "Suspended"].includes(requestedStatus)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid member status.",
                },
                { status: 400 }
            );
        }

        const memberObjectId = new ObjectId(memberId);

        const member = await db.collection("members").findOne({
            _id: memberObjectId,
            role: "member",
        });

        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member not found.",
                },
                { status: 404 }
            );
        }

        const newAccountStatus =
            requestedStatus === "Active" ? "active" : "suspended";

        await db.collection("members").updateOne(
            {
                _id: memberObjectId,
                role: "member",
            },
            {
                $set: {
                    accountStatus: newAccountStatus,
                    updatedAt: new Date(),
                },
            }
        );

        // Membership payment status is deliberately unchanged
        const updatedMember = await db.collection("members").findOne(
            {
                _id: memberObjectId,
                role: "member",
            },
            {
                projection: {
                    password: 0,
                },
            }
        );

        return NextResponse.json({
            success: true,
            message:
                requestedStatus === "Active"
                    ? "Member account approved/reactivated successfully."
                    : "Member account suspended successfully.",
            member: formatMember(updatedMember),
        });

    } catch (error) {
        console.error("Admin members PATCH error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to update member status.",
            },
            { status: 500 }
        );
    }
}

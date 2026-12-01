import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Get today's date in India
function getTodayInIndia() {
    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find(p => p.type === "year").value;
    const month = parts.find(p => p.type === "month").value;
    const day = parts.find(p => p.type === "day").value;

    return `${year}-${month}-${day}`;
}

// Convert a date into YYYY-MM-DD using India timezone
function getDateKey(value) {
    if (!value) return null;

    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}/.test(value)
    ) {
        return value.slice(0, 10);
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

    const year = parts.find(p => p.type === "year").value;
    const month = parts.find(p => p.type === "month").value;
    const day = parts.find(p => p.type === "day").value;

    return `${year}-${month}-${day}`;
}

// GET: Fetch coupons assigned to the logged-in member
export async function GET() {
    try {
        // Verify logged-in member
        const session = await getAuthenticatedSession();

        if (
            !session ||
            session.role !== "member" ||
            !ObjectId.isValid(session.memberId)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please login first.",
                },
                { status: 401 }
            );
        }

        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const memberId = new ObjectId(session.memberId);

        const memberIdValues = [
            memberId,
            memberId.toString(),
        ];

        // Check member account
        const member = await db.collection("members").findOne(
            {
                _id: memberId,
                role: "member",
            },
            {
                projection: {
                    fullName: 1,
                    accountStatus: 1,
                },
            }
        );

        if (!member || member.accountStatus !== "active") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your account is not active.",
                },
                { status: 403 }
            );
        }

        const today = getTodayInIndia();

        // Fetch active membership coupons
        // Legacy coupons without distribution remain available to all members.
        const coupons = await db.collection("coupons")
            .find({
                status: "Active",

                appliesTo: {
                    $in: ["Membership", "Both"],
                },

                $or: [
                    {
                        "distribution.audience": "all",
                    },
                    {
                        "distribution.memberIds": {
                            $in: memberIdValues,
                        },
                    },
                    {
                        distribution: {
                            $exists: false,
                        },
                    },
                ],
            })
            .sort({ createdAt: -1 })
            .limit(200)
            .toArray();

        const redemptionCollection = db.collection(
            "couponRedemptions"
        );

        // Prepare coupons for member dashboard
        const availableCoupons = [];

        for (const coupon of coupons) {
            const startDate = getDateKey(coupon.startsAt);
            const expiryDate = getDateKey(coupon.expiresAt);

            // Ignore coupons that have not started
            if (startDate && startDate > today) {
                continue;
            }

            // Ignore expired coupons
            if (expiryDate && expiryDate < today) {
                continue;
            }

            const usageCount = Number(coupon.usageCount || 0);
            const usageLimit = Number(coupon.usageLimit || 0);

            // Check total coupon usage limit
            if (
                usageLimit > 0 &&
                usageCount >= usageLimit
            ) {
                continue;
            }

            // Count how many times this member has redeemed this coupon
            const redeemedCount =
                await redemptionCollection.countDocuments({
                    couponId: {
                        $in: [
                            coupon._id,
                            coupon._id.toString(),
                        ],
                    },

                    memberId: {
                        $in: memberIdValues,
                    },
                });

            const perUserLimit = Number(
                coupon.perUserLimit || 0
            );

            // Check per-member usage limit
            if (
                perUserLimit > 0 &&
                redeemedCount >= perUserLimit
            ) {
                continue;
            }

            availableCoupons.push({
                id: coupon._id.toString(),

                code: coupon.code || "",
                description: coupon.description || "",

                discountType: coupon.discountType || "",
                discountValue: Number(coupon.discountValue || 0),

                appliesTo: coupon.appliesTo || "Membership",

                eligiblePlans: coupon.eligiblePlans || [],

                minOrderAmount: Number(
                    coupon.minOrderAmount || 0
                ),

                maxDiscount: coupon.maxDiscount ?? null,

                usageLimit: usageLimit || null,
                usageCount,

                perUserLimit: perUserLimit || null,
                redeemedCount,

                remainingForMember:
                    perUserLimit > 0
                        ? Math.max(
                            0,
                            perUserLimit - redeemedCount
                        )
                        : null,

                startsAt: coupon.startsAt || null,
                expiresAt: coupon.expiresAt || null,
            });
        }

        return NextResponse.json({
            success: true,
            message: "Coupons fetched successfully.",
            coupons: availableCoupons,
        });

    } catch (error) {
        console.error("Member coupons GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load available coupons.",
            },
            { status: 500 }
        );
    }
}
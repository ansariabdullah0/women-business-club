
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import {
    createHmac,
    timingSafeEqual,
} from "crypto";
import { cookies } from "next/headers";
import clientPromise from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const planPrices = {
    Starter: 999,
    Growth: 1999,
    Premium: 3999,
};

function roundMoney(value) {
    return Math.round(
        (value + Number.EPSILON) * 100
    ) / 100;
}

// Verify temporary payment session
async function getPaymentSession() {
    try {
        const secret = process.env.SESSION_SECRET;

        if (!secret || secret.length < 32) {
            return null;
        }

        const cookieStore = await cookies();

        const token = cookieStore.get(
            "wbc_payment_session"
        )?.value;

        if (!token) return null;

        const parts = token.split(".");

        if (parts.length !== 2) return null;

        const [payload, signature] = parts;

        const expectedSignature = createHmac(
            "sha256",
            secret
        )
            .update(payload)
            .digest();

        const receivedSignature = Buffer.from(
            signature,
            "base64url"
        );

        if (
            expectedSignature.length !== receivedSignature.length ||
            !timingSafeEqual(
                expectedSignature,
                receivedSignature
            )
        ) {
            return null;
        }

        const session = JSON.parse(
            Buffer.from(
                payload,
                "base64url"
            ).toString("utf8")
        );

        if (
            session.purpose !== "payment" ||
            !session.memberId ||
            !ObjectId.isValid(session.memberId) ||
            !session.exp ||
            session.exp <= Math.floor(Date.now() / 1000)
        ) {
            return null;
        }

        return session;

    } catch {
        return null;
    }
}

// Verify mock payment configuration
function isMockPaymentEnabled() {
    return (
        process.env.NODE_ENV !== "production" &&
        process.env.ENABLE_MOCK_PAYMENTS === "true"
    );
}

// Check whether coupon belongs to this member
function isCouponAssignedToMember(coupon, member) {
    const distribution = coupon.distribution;

    // Older coupons without distribution remain available
    if (
        distribution === undefined ||
        distribution === null
    ) {
        return true;
    }

    if (
        typeof distribution !== "object" ||
        Array.isArray(distribution)
    ) {
        return false;
    }

    if (distribution.audience === "all") {
        return true;
    }

    if (
        !["new", "existing", "selected"].includes(
            distribution.audience
        )
    ) {
        return false;
    }

    const memberIds = Array.isArray(
        distribution.memberIds
    )
        ? distribution.memberIds
        : [];

    const currentMemberId = member._id.toString();

    return memberIds.some(
        (id) =>
            id !== null &&
            id !== undefined &&
            String(id) === currentMemberId
    );
}

// GET: Fetch available coupons for registration payment
export async function GET() {
    try {
        if (!isMockPaymentEnabled()) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Demo payments are disabled.",
                },
                { status: 403 }
            );
        }

        const session = await getPaymentSession();

        if (!session) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Payment session expired. Please register again.",
                },
                { status: 401 }
            );
        }

        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const member = await db.collection("members").findOne({
            _id: new ObjectId(session.memberId),
            role: "member",
        });

        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member account not found.",
                },
                { status: 404 }
            );
        }

        if (
            member.accountStatus !== "pending_payment" ||
            !["pending", "failed"].includes(
                String(member.paymentStatus || "").toLowerCase()
            )
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your account is not eligible for payment.",
                },
                { status: 403 }
            );
        }

        const baseAmount = planPrices[member.membershipPlan];

        if (!baseAmount) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid membership plan.",
                },
                { status: 400 }
            );
        }

        const now = new Date();

        const couponDocuments = await db
            .collection("coupons")
            .find({
                status: "Active",
            })
            .sort({ createdAt: -1 })
            .limit(500)
            .toArray();

        const redemptionCollection = db.collection(
            "couponRedemptions"
        );

        const availableCoupons = [];

        for (const coupon of couponDocuments) {
            // Only membership and Both coupons
            if (
                !["Membership", "Both"].includes(
                    coupon.appliesTo
                )
            ) {
                continue;
            }

            // Verify coupon distribution
            if (
                !isCouponAssignedToMember(coupon, member)
            ) {
                continue;
            }

            // Check validity dates
            const startsAt = new Date(coupon.startsAt);
            const expiresAt = new Date(coupon.expiresAt);

            if (
                Number.isNaN(startsAt.getTime()) ||
                Number.isNaN(expiresAt.getTime()) ||
                startsAt > now ||
                expiresAt <= now
            ) {
                continue;
            }

            // Check membership plan
            const eligiblePlans = Array.isArray(
                coupon.eligiblePlans
            )
                ? coupon.eligiblePlans
                : [];

            if (
                eligiblePlans.length > 0 &&
                !eligiblePlans.includes(member.membershipPlan)
            ) {
                continue;
            }

            // Check minimum order amount
            const minimumAmount = Number(
                coupon.minOrderAmount || 0
            );

            if (baseAmount < minimumAmount) {
                continue;
            }

            // Check total usage limit
            const usageCount = Number(
                coupon.usageCount || 0
            );

            const usageLimit = coupon.usageLimit ?? null;

            if (
                usageLimit !== null &&
                usageCount >= Number(usageLimit)
            ) {
                continue;
            }

            // Check per-member redemption limit
            const perUserLimit = Number(
                coupon.perUserLimit || 1
            );

            const redeemedCount =
                await redemptionCollection.countDocuments({
                    couponId: {
                        $in: [
                            coupon._id,
                            coupon._id.toString(),
                        ],
                    },

                    memberId: {
                        $in: [
                            member._id,
                            member._id.toString(),
                        ],
                    },

                    status: "redeemed",
                });

            if (redeemedCount >= perUserLimit) {
                continue;
            }

            // Calculate discount preview
            const discountValue = Number(
                coupon.discountValue
            );

            if (
                !Number.isFinite(discountValue) ||
                discountValue <= 0
            ) {
                continue;
            }

            let discountAmount = 0;

            if (coupon.discountType === "Percentage") {
                discountAmount =
                    baseAmount * (discountValue / 100);

                if (
                    coupon.maxDiscount !== null &&
                    coupon.maxDiscount !== undefined
                ) {
                    const maximumDiscount = Number(
                        coupon.maxDiscount
                    );

                    if (!Number.isFinite(maximumDiscount)) {
                        continue;
                    }

                    discountAmount = Math.min(
                        discountAmount,
                        maximumDiscount
                    );
                }

            } else if (coupon.discountType === "Fixed") {
                discountAmount = discountValue;

            } else {
                continue;
            }

            discountAmount = roundMoney(
                Math.min(baseAmount, discountAmount)
            );

            const payableAmount = roundMoney(
                Math.max(0, baseAmount - discountAmount)
            );

            const isApplied =
                member.pendingCoupon?.couponId?.toString() ===
                coupon._id.toString();

            availableCoupons.push({
                id: coupon._id.toString(),

                code: coupon.code,
                description: coupon.description || "",

                discountType: coupon.discountType,
                discountValue: coupon.discountValue,

                discountAmount,
                baseAmount,
                payableAmount,

                appliesTo: coupon.appliesTo,
                eligiblePlans,

                minOrderAmount: minimumAmount,
                maxDiscount: coupon.maxDiscount ?? null,

                usageLimit,
                usageCount,

                perUserLimit,
                redeemedCount,

                remainingForMember: Math.max(
                    0,
                    perUserLimit - redeemedCount
                ),

                expiresAt: coupon.expiresAt,

                isApplied,
            });
        }

        return NextResponse.json(
            {
                success: true,
                membershipPlan: member.membershipPlan,
                coupons: availableCoupons,
                total: availableCoupons.length,
            },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );

    } catch (error) {
        console.error(
            "Available Payment Coupons Error:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load available coupons.",
            },
            { status: 500 }
        );
    }
}

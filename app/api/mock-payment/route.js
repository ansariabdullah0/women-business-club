
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { randomUUID, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import clientPromise from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Fixed membership plan prices
const planPrices = {
    Starter: 999,
    Growth: 1999,
    Premium: 3999,
};

// Round monetary values to two decimal places
function roundMoney(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}

// Verify temporary payment session
async function getPaymentSession() {
    try {
        const secret = process.env.SESSION_SECRET;

        if (!secret || secret.length < 32) {
            return null;
        }

        const cookieStore = await cookies();
        const token = cookieStore.get("wbc_payment_session")?.value;

        if (!token) return null;

        const parts = token.split(".");

        if (parts.length !== 2) return null;

        const [payload, signature] = parts;

        const expectedSignature = createHmac("sha256", secret)
            .update(payload)
            .digest();

        const receivedSignature = Buffer.from(
            signature,
            "base64url"
        );

        if (
            expectedSignature.length !== receivedSignature.length ||
            !timingSafeEqual(expectedSignature, receivedSignature)
        ) {
            return null;
        }

        const session = JSON.parse(
            Buffer.from(payload, "base64url").toString("utf8")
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

// Check mock payment availability
function isMockPaymentEnabled() {
    return (
        process.env.NODE_ENV !== "production" &&
        process.env.ENABLE_MOCK_PAYMENTS === "true"
    );
}

// Check payment eligibility
function isPaymentEligible(member) {
    return (
        member.accountStatus === "pending_payment" &&
        ["pending", "failed"].includes(
            String(member.paymentStatus || "").toLowerCase()
        )
    );
}

// Validate coupon and calculate discount
async function calculateCouponQuote(db, member, coupon, baseAmount) {
    const now = new Date();

    if (!coupon) {
        return {
            error: "Coupon not found.",
        };
    }

    if (coupon.status !== "Active") {
        return {
            error: "This coupon is inactive.",
        };
    }

    const startsAt = new Date(coupon.startsAt);
    const expiresAt = new Date(coupon.expiresAt);

    if (
        Number.isNaN(startsAt.getTime()) ||
        Number.isNaN(expiresAt.getTime())
    ) {
        return {
            error: "Coupon validity dates are invalid.",
        };
    }

    if (startsAt > now) {
        return {
            error: "This coupon is not active yet.",
        };
    }

    if (expiresAt <= now) {
        return {
            error: "This coupon has expired.",
        };
    }

    // Membership payment accepts Membership and Both coupons
    if (!["Membership", "Both"].includes(coupon.appliesTo)) {
        return {
            error: "This coupon cannot be used for membership payment.",
        };
    }

    // Check eligible membership plans
    const eligiblePlans = Array.isArray(coupon.eligiblePlans)
        ? coupon.eligiblePlans
        : [];

    if (
        eligiblePlans.length > 0 &&
        !eligiblePlans.includes(member.membershipPlan)
    ) {
        return {
            error: `This coupon is not valid for the ${member.membershipPlan} plan.`,
        };
    }

    // Check minimum order amount
    const minimumAmount = Number(coupon.minOrderAmount || 0);

    if (baseAmount < minimumAmount) {
        return {
            error: `Minimum order amount for this coupon is ₹${minimumAmount}.`,
        };
    }

    // Check global usage limit
    const usageLimit = coupon.usageLimit ?? null;
    const usageCount = Number(coupon.usageCount || 0);

    if (
        usageLimit !== null &&
        usageCount >= Number(usageLimit)
    ) {
        return {
            error: "This coupon has reached its usage limit.",
        };
    }

    // Check member-specific usage limit
    const perUserLimit = Number(coupon.perUserLimit || 1);

    const previousRedemptions = await db
        .collection("couponRedemptions")
        .countDocuments({
            couponId: coupon._id,
            memberId: member._id,
            status: "redeemed",
        });

    if (previousRedemptions >= perUserLimit) {
        return {
            error: "You have already used this coupon the maximum allowed number of times.",
        };
    }

    const discountValue = Number(coupon.discountValue);

    if (
        !Number.isFinite(discountValue) ||
        discountValue <= 0
    ) {
        return {
            error: "Coupon discount is invalid.",
        };
    }

    let discountAmount = 0;

    if (coupon.discountType === "Percentage") {
        discountAmount =
            baseAmount * (discountValue / 100);

        if (coupon.maxDiscount !== null && coupon.maxDiscount !== undefined) {
            discountAmount = Math.min(
                discountAmount,
                Number(coupon.maxDiscount)
            );
        }

    } else if (coupon.discountType === "Fixed") {
        discountAmount = discountValue;

    } else {
        return {
            error: "Unsupported coupon discount type.",
        };
    }

    // Discount cannot exceed the original membership amount
    discountAmount = roundMoney(
        Math.min(baseAmount, discountAmount)
    );

    const payableAmount = roundMoney(
        Math.max(0, baseAmount - discountAmount)
    );

    return {
        coupon,

        pricing: {
            baseAmount,
            discountAmount,
            payableAmount,

            appliedCoupon: {
                code: coupon.code,
                description: coupon.description || "",
                discountType: coupon.discountType,
                discountValue: coupon.discountValue,
            },
        },
    };
}

// Find saved coupon and recalculate its current validity
async function getSavedCouponQuote(db, member, baseAmount) {
    const basePricing = {
        baseAmount,
        discountAmount: 0,
        payableAmount: baseAmount,
        appliedCoupon: null,
    };

    const pendingCoupon = member.pendingCoupon;

    if (!pendingCoupon) {
        return {
            pricing: basePricing,
            couponMessage: "",
        };
    }

    const couponId = pendingCoupon.couponId?.toString();

    if (!couponId || !ObjectId.isValid(couponId)) {
        return {
            pricing: basePricing,
            couponMessage: "Saved coupon details are invalid. Please apply the coupon again.",
        };
    }

    const coupon = await db.collection("coupons").findOne({
        _id: new ObjectId(couponId),
        code: pendingCoupon.code,
    });

    if (!coupon) {
        return {
            pricing: basePricing,
            couponMessage: "Your previously applied coupon is no longer available. Please apply another coupon.",
        };
    }

    const result = await calculateCouponQuote(
        db,
        member,
        coupon,
        baseAmount
    );

    if (result.error) {
        return {
            pricing: basePricing,
            couponMessage: result.error,
        };
    }

    return {
        pricing: result.pricing,
        couponMessage: "",
    };
}

// Check mock payment configuration
function checkMockPayment() {
    return NextResponse.json(
        {
            success: false,
            message: "Demo payments are disabled.",
        },
        { status: 403 }
    );
}

// ============================================================
// GET: Fetch registered member's payment details
// ============================================================

export async function GET() {
    try {
        if (!isMockPaymentEnabled()) {
            return checkMockPayment();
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
                    message: "Member not found.",
                },
                { status: 404 }
            );
        }

        if (
            String(member.accountStatus || "").toLowerCase() === "suspended"
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your account is suspended.",
                },
                { status: 403 }
            );
        }

        if (!isPaymentEligible(member)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This account is not eligible for payment.",
                },
                { status: 403 }
            );
        }

        const amount = planPrices[member.membershipPlan];

        if (!amount) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid membership plan.",
                },
                { status: 400 }
            );
        }

        const savedCoupon = await getSavedCouponQuote(
            db,
            member,
            amount
        );

        return NextResponse.json({
            success: true,

            member: {
                fullName: member.fullName,
                membershipPlan: member.membershipPlan,
                amount,
                accountStatus: member.accountStatus,
                membershipStatus: member.membershipStatus,
                paymentStatus: member.paymentStatus || "pending",
            },

            pricing: savedCoupon.pricing,
            couponMessage: savedCoupon.couponMessage,
        });

    } catch (error) {
        console.error("Get Payment Details Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load payment details.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// POST: Apply/remove coupon or simulate demo payment
// ============================================================

export async function POST(request) {
    try {
        if (!isMockPaymentEnabled()) {
            return checkMockPayment();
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

        let body;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid request data.",
                },
                { status: 400 }
            );
        }

        const { action } = body;

        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const members = db.collection("members");
        const coupons = db.collection("coupons");
        const redemptions = db.collection("couponRedemptions");

        const member = await members.findOne({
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
            String(member.accountStatus || "").toLowerCase() === "suspended"
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your account is suspended.",
                },
                { status: 403 }
            );
        }

        if (!isPaymentEligible(member)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Account is not eligible for payment.",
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

        // ----------------------------------------------------
        // APPLY COUPON
        // ----------------------------------------------------

        if (action === "applyCoupon") {
            const code = String(body.code || "")
                .trim()
                .toUpperCase();

            if (!/^[A-Z0-9_-]{3,30}$/.test(code)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Please enter a valid coupon code.",
                    },
                    { status: 400 }
                );
            }

            const coupon = await coupons.findOne({
                code,
            });

            if (!coupon) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid coupon code.",
                    },
                    { status: 404 }
                );
            }

            const validation = await calculateCouponQuote(
                db,
                member,
                coupon,
                baseAmount
            );

            if (validation.error) {
                return NextResponse.json(
                    {
                        success: false,
                        message: validation.error,
                    },
                    { status: 400 }
                );
            }

            const updateResult = await members.updateOne(
                {
                    _id: member._id,
                    role: "member",
                    accountStatus: "pending_payment",
                    paymentStatus: {
                        $in: ["pending", "failed"],
                    },
                },
                {
                    $set: {
                        pendingCoupon: {
                            couponId: coupon._id,
                            code: coupon.code,
                            appliedAt: new Date(),
                        },
                        updatedAt: new Date(),
                    },
                }
            );

            if (updateResult.modifiedCount !== 1) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Unable to apply coupon. Please refresh and try again.",
                    },
                    { status: 409 }
                );
            }

            return NextResponse.json({
                success: true,
                message: "Coupon applied successfully.",
                pricing: validation.pricing,
            });
        }

        // ----------------------------------------------------
        // REMOVE COUPON
        // ----------------------------------------------------

        if (action === "removeCoupon") {
            const updateResult = await members.updateOne(
                {
                    _id: member._id,
                    role: "member",
                    accountStatus: "pending_payment",
                    paymentStatus: {
                        $in: ["pending", "failed"],
                    },
                },
                {
                    $unset: {
                        pendingCoupon: "",
                    },
                    $set: {
                        updatedAt: new Date(),
                    },
                }
            );

            if (updateResult.matchedCount === 0) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Unable to remove coupon.",
                    },
                    { status: 409 }
                );
            }

            return NextResponse.json({
                success: true,
                message: "Coupon removed successfully.",

                pricing: {
                    baseAmount,
                    discountAmount: 0,
                    payableAmount: baseAmount,
                    appliedCoupon: null,
                },
            });
        }

        // Validate payment action
        if (!["success", "failed"].includes(action)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid payment action.",
                },
                { status: 400 }
            );
        }

        // ----------------------------------------------------
        // SIMULATE FAILED PAYMENT
        // ----------------------------------------------------

        if (action === "failed") {
            const result = await members.updateOne(
                {
                    _id: member._id,
                    accountStatus: "pending_payment",
                    paymentStatus: {
                        $in: ["pending", "failed"],
                    },
                },
                {
                    $set: {
                        paymentStatus: "failed",
                        updatedAt: new Date(),
                    },
                }
            );

            if (result.modifiedCount !== 1) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Payment status could not be updated.",
                    },
                    { status: 409 }
                );
            }

            // Coupon is not redeemed on a failed payment.
            // The applied coupon remains available for retry.
            return NextResponse.json({
                success: true,
                paymentStatus: "failed",
                message: "Demo payment failed. You can try again.",
            });
        }

        // ----------------------------------------------------
        // PREPARE PAYMENT AND REVALIDATE APPLIED COUPON
        // ----------------------------------------------------

        let coupon = null;

        let pricing = {
            baseAmount,
            discountAmount: 0,
            payableAmount: baseAmount,
            appliedCoupon: null,
        };

        if (member.pendingCoupon) {
            const couponId =
                member.pendingCoupon.couponId?.toString();

            if (
                !couponId ||
                !ObjectId.isValid(couponId)
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Applied coupon details are invalid. Please remove and apply the coupon again.",
                    },
                    { status: 409 }
                );
            }

            coupon = await coupons.findOne({
                _id: new ObjectId(couponId),
                code: member.pendingCoupon.code,
            });

            if (!coupon) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Applied coupon is no longer available. Please remove it and try another coupon.",
                    },
                    { status: 409 }
                );
            }

            const validation = await calculateCouponQuote(
                db,
                member,
                coupon,
                baseAmount
            );

            if (validation.error) {
                return NextResponse.json(
                    {
                        success: false,
                        message: validation.error,
                    },
                    { status: 409 }
                );
            }

            pricing = validation.pricing;
        }

        const now = new Date();

        const expiryDate = new Date(now);
        expiryDate.setFullYear(
            expiryDate.getFullYear() + 1
        );

        const paymentReference = `MOCK-${randomUUID()}`;

        // ----------------------------------------------------
        // RESERVE GLOBAL COUPON USAGE
        // ----------------------------------------------------

        let couponUsageReserved = false;

        if (coupon) {
            const reserveResult = await coupons.updateOne(
                {
                    _id: coupon._id,
                    status: "Active",
                    startsAt: {
                        $lte: now,
                    },
                    expiresAt: {
                        $gt: now,
                    },

                    // Atomically enforce the global usage limit
                    $or: [
                        {
                            usageLimit: null,
                        },
                        {
                            usageLimit: {
                                $exists: false,
                            },
                        },
                        {
                            $expr: {
                                $lt: [
                                    {
                                        $ifNull: [
                                            "$usageCount",
                                            0,
                                        ],
                                    },
                                    "$usageLimit",
                                ],
                            },
                        },
                    ],
                },
                {
                    $inc: {
                        usageCount: 1,
                    },
                    $set: {
                        updatedAt: now,
                    },
                }
            );

            if (reserveResult.modifiedCount !== 1) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This coupon has expired, been deactivated or reached its usage limit.",
                    },
                    { status: 409 }
                );
            }

            couponUsageReserved = true;
        }

        // ----------------------------------------------------
        // ACTIVATE MEMBERSHIP AFTER PAYMENT
        // ----------------------------------------------------

        const memberFilter = {
            _id: member._id,
            role: "member",
            accountStatus: "pending_payment",
            paymentStatus: {
                $in: ["pending", "failed"],
            },
        };

        if (coupon) {
            // Ensure the same applied coupon is still present
            memberFilter["pendingCoupon.couponId"] = coupon._id;
        } else {
            // Prevent paying full price if a coupon was applied concurrently
            memberFilter.pendingCoupon = {
                $in: [null],
            };
        }

        const paymentUpdate = {
            accountStatus: "active",
            membershipStatus: "active",
            paymentStatus: "paid",

            paymentMethod: "mock",
            paymentAmount: pricing.payableAmount,
            membershipAmount: pricing.payableAmount,
            originalMembershipAmount: baseAmount,
            discountAmount: pricing.discountAmount,

            paymentReference,
            paidAt: now,

            membershipStartDate: now,
            membershipExpiryDate: expiryDate,

            updatedAt: now,
        };

        if (coupon) {
            paymentUpdate.couponId = coupon._id;
            paymentUpdate.couponCode = coupon.code;
            paymentUpdate.couponDiscountType = coupon.discountType;
            paymentUpdate.couponDiscountValue = coupon.discountValue;
            paymentUpdate.couponDiscountAmount = pricing.discountAmount;
        }

        const updateResult = await members.updateOne(
            memberFilter,
            {
                $set: paymentUpdate,
                $unset: {
                    pendingCoupon: "",
                },
            }
        );

        if (updateResult.modifiedCount !== 1) {
            // Best-effort release if member payment was not completed
            if (couponUsageReserved) {
                await coupons.updateOne(
                    {
                        _id: coupon._id,
                        usageCount: {
                            $gt: 0,
                        },
                    },
                    {
                        $inc: {
                            usageCount: -1,
                        },
                    }
                );
            }

            return NextResponse.json(
                {
                    success: false,
                    message: "Payment could not be completed. Please refresh and try again.",
                },
                { status: 409 }
            );
        }

        // ----------------------------------------------------
        // SAVE COUPON REDEMPTION HISTORY
        // ----------------------------------------------------

        if (coupon) {
            try {
                await redemptions.createIndex({
                    couponId: 1,
                    memberId: 1,
                    redeemedAt: -1,
                });

                await redemptions.insertOne({
                    couponId: coupon._id,
                    memberId: member._id,
                    memberCode: member.memberCode || null,

                    couponCode: coupon.code,
                    discountType: coupon.discountType,
                    discountValue: coupon.discountValue,

                    originalAmount: baseAmount,
                    discountAmount: pricing.discountAmount,
                    finalAmount: pricing.payableAmount,

                    paymentReference,
                    status: "redeemed",

                    redeemedAt: now,
                    createdAt: now,
                });

            } catch (redemptionError) {
                // Payment has already succeeded. Keep the successful
                // payment and log the history issue for reconciliation.
                console.error(
                    "Coupon redemption history error:",
                    redemptionError
                );
            }
        }

        // ----------------------------------------------------
        // REMOVE TEMPORARY PAYMENT ACCESS
        // ----------------------------------------------------

        const response = NextResponse.json({
            success: true,
            paymentStatus: "paid",

            amount: pricing.payableAmount,
            originalAmount: baseAmount,
            discountAmount: pricing.discountAmount,

            couponCode: coupon?.code || null,

            paymentReference,

            message: coupon
                ? "Demo payment successful. Coupon redeemed and membership activated."
                : "Demo payment successful. Membership activated.",
        });

        response.cookies.set("wbc_payment_session", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 0,
        });

        return response;

    } catch (error) {
        console.error("Mock Payment API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong during demo payment.",
            },

            { status: 500 }
        );
    }
}
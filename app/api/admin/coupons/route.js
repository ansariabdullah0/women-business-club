
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedDiscountTypes = ["Percentage", "Fixed"];
const allowedTargets = ["Membership", "Event", "Both"];
const allowedStatuses = ["Active", "Inactive"];
const allowedPlans = ["Starter", "Growth", "Premium"];

const allowedAudiences = [
    "all",
    "new",
    "existing",
    "selected",
];

const NEW_MEMBER_DAYS = 30;

const eligibleAccountStatuses = [
    "active",
    "pending_payment",
];

// Authenticate admin and connect database
async function getAdminDatabase() {
    const session = await getAuthenticatedSession();

    if (!session || session.role !== "admin") {
        return null;
    }

    const client = await clientPromise;

    const db = client.db(
        process.env.DB_NAME || "women_business_club"
    );

    return { db, session };
}

// Parse date safely
function parseDate(value) {
    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

// Get member registration date
function getMemberCreatedDate(member) {
    const value =
        member.createdAt ||
        member.joinedAt ||
        member.registeredAt ||
        null;

    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

// Serialize coupon for API response
function serializeCoupon(coupon) {
    const distribution = coupon.distribution || {};

    return {
        id: coupon._id.toString(),

        code: coupon.code,
        description: coupon.description || "",

        discountType: coupon.discountType,
        discountValue: coupon.discountValue,

        appliesTo: coupon.appliesTo,
        eligiblePlans: coupon.eligiblePlans || [],

        minOrderAmount: coupon.minOrderAmount || 0,
        maxDiscount: coupon.maxDiscount ?? null,

        usageLimit: coupon.usageLimit ?? null,
        usageCount: coupon.usageCount || 0,
        perUserLimit: coupon.perUserLimit,

        startsAt: coupon.startsAt,
        expiresAt: coupon.expiresAt,

        status: coupon.status,

        distribution: {
            audience: distribution.audience || "all",

            memberCount:
                distribution.audience === "all"
                    ? null
                    : (
                        distribution.memberCount ??
                        distribution.memberIds?.length ??
                        0
                    ),

            newMemberDays:
                distribution.newMemberDays || NEW_MEMBER_DAYS,
        },

        createdAt: coupon.createdAt,
        updatedAt: coupon.updatedAt,
    };
}

// Validate coupon details
function validateCoupon(body) {
    const code = String(body.code || "")
        .trim()
        .toUpperCase();

    const description = String(
        body.description || ""
    ).trim();

    const discountType = body.discountType;
    const appliesTo = body.appliesTo;

    const discountValue = Number(body.discountValue);

    const minOrderAmount =
        body.minOrderAmount === "" ||
            body.minOrderAmount === undefined
            ? 0
            : Number(body.minOrderAmount);

    const maxDiscount =
        body.maxDiscount === "" ||
            body.maxDiscount === undefined ||
            body.maxDiscount === null
            ? null
            : Number(body.maxDiscount);

    const usageLimit =
        body.usageLimit === "" ||
            body.usageLimit === undefined ||
            body.usageLimit === null
            ? null
            : Number(body.usageLimit);

    const perUserLimit =
        body.perUserLimit === "" ||
            body.perUserLimit === undefined
            ? 1
            : Number(body.perUserLimit);

    const startsAt = body.startsAt
        ? parseDate(body.startsAt)
        : new Date();

    const expiresAt = parseDate(body.expiresAt);

    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) {
        return {
            error: "Coupon code must contain 3-30 letters, numbers, hyphens or underscores.",
        };
    }

    if (description.length > 200) {
        return {
            error: "Description cannot exceed 200 characters.",
        };
    }

    if (!allowedDiscountTypes.includes(discountType)) {
        return {
            error: "Invalid discount type.",
        };
    }

    if (!allowedTargets.includes(appliesTo)) {
        return {
            error: "Invalid coupon application type.",
        };
    }

    if (
        !Number.isFinite(discountValue) ||
        discountValue <= 0 ||
        (discountType === "Percentage" && discountValue > 100) ||
        (discountType === "Fixed" && discountValue > 1000000)
    ) {
        return {
            error: "Please enter a valid discount value.",
        };
    }

    if (
        !Number.isFinite(minOrderAmount) ||
        minOrderAmount < 0 ||
        minOrderAmount > 1000000
    ) {
        return {
            error: "Invalid minimum order amount.",
        };
    }

    if (
        maxDiscount !== null &&
        (
            discountType !== "Percentage" ||
            !Number.isFinite(maxDiscount) ||
            maxDiscount <= 0 ||
            maxDiscount > 1000000
        )
    ) {
        return {
            error: "Invalid maximum discount amount.",
        };
    }

    if (
        usageLimit !== null &&
        (
            !Number.isInteger(usageLimit) ||
            usageLimit < 1 ||
            usageLimit > 1000000
        )
    ) {
        return {
            error: "Invalid coupon usage limit.",
        };
    }

    if (
        !Number.isInteger(perUserLimit) ||
        perUserLimit < 1 ||
        perUserLimit > 100
    ) {
        return {
            error: "Per-member usage limit must be between 1 and 100.",
        };
    }

    if (!startsAt || !expiresAt || expiresAt <= startsAt) {
        return {
            error: "Please enter valid coupon start and expiry dates.",
        };
    }

    if (expiresAt <= new Date()) {
        return {
            error: "Coupon expiry must be in the future.",
        };
    }

    let eligiblePlans = [];

    if (body.eligiblePlans !== undefined) {
        if (!Array.isArray(body.eligiblePlans)) {
            return {
                error: "Eligible plans must be an array.",
            };
        }

        if (
            body.eligiblePlans.some(
                (plan) => !allowedPlans.includes(plan)
            )
        ) {
            return {
                error: "Invalid membership plan selected.",
            };
        }

        eligiblePlans = [...new Set(body.eligiblePlans)];
    }

    return {
        coupon: {
            code,
            description,
            discountType,
            discountValue,
            appliesTo,

            eligiblePlans:
                appliesTo === "Event"
                    ? []
                    : eligiblePlans,

            minOrderAmount,

            maxDiscount:
                discountType === "Percentage"
                    ? maxDiscount
                    : null,

            usageLimit,
            perUserLimit,
            startsAt,
            expiresAt,
        },
    };
}

// Prepare coupon distribution
async function prepareDistribution(
    db,
    rawDistribution,
    now
) {
    const audience =
        typeof rawDistribution === "string"
            ? rawDistribution
            : rawDistribution?.audience || "all";

    if (!allowedAudiences.includes(audience)) {
        return {
            error: "Invalid member audience selected.",
        };
    }

    // All Members
    if (audience === "all") {
        return {
            distribution: {
                audience: "all",
                memberIds: [],
                memberCount: null,
                assignedAt: now,
                newMemberDays: NEW_MEMBER_DAYS,
            },
        };
    }

    const membersCollection = db.collection("members");

    // Selected Members
    if (audience === "selected") {
        const rawIds = rawDistribution?.memberIds;

        if (
            !Array.isArray(rawIds) ||
            rawIds.length === 0
        ) {
            return {
                error: "Please select at least one member.",
            };
        }

        const uniqueIds = [
            ...new Set(rawIds.map(String)),
        ];

        if (
            uniqueIds.length > 1000 ||
            uniqueIds.some(
                (id) => !ObjectId.isValid(id)
            )
        ) {
            return {
                error: "One or more selected member IDs are invalid.",
            };
        }

        const objectIds = uniqueIds.map(
            (id) => new ObjectId(id)
        );

        const selectedMembers = await membersCollection
            .find(
                {
                    _id: {
                        $in: objectIds,
                    },

                    role: "member",

                    accountStatus: {
                        $in: eligibleAccountStatuses,
                    },
                },
                {
                    projection: {
                        _id: 1,
                    },
                }
            )
            .toArray();

        if (selectedMembers.length !== objectIds.length) {
            return {
                error: "Some selected members are invalid or inactive. Please refresh the member list.",
            };
        }

        return {
            distribution: {
                audience: "selected",

                memberIds: selectedMembers.map(
                    (member) => member._id
                ),

                memberCount: selectedMembers.length,
                assignedAt: now,
                newMemberDays: NEW_MEMBER_DAYS,
            },
        };
    }

    // New Members and Existing Members
    const registeredMembers = await membersCollection
        .find(
            {
                role: "member",

                accountStatus: {
                    $in: eligibleAccountStatuses,
                },
            },
            {
                projection: {
                    _id: 1,
                    createdAt: 1,
                    joinedAt: 1,
                    registeredAt: 1,
                },
            }
        )
        .toArray();

    const cutoffDate = new Date(
        now.getTime() -
        NEW_MEMBER_DAYS * 24 * 60 * 60 * 1000
    );

    const matchingMembers = registeredMembers.filter(
        (member) => {
            const createdDate = getMemberCreatedDate(member);

            // Members without a registration date
            // are treated as existing members.
            if (!createdDate) {
                return audience === "existing";
            }

            if (audience === "new") {
                return createdDate >= cutoffDate;
            }

            return createdDate < cutoffDate;
        }
    );

    if (matchingMembers.length === 0) {
        return {
            error:
                audience === "new"
                    ? "No eligible new members registered within the last 30 days were found."
                    : "No eligible existing members were found.",
        };
    }

    return {
        distribution: {
            audience,

            memberIds: matchingMembers.map(
                (member) => member._id
            ),

            memberCount: matchingMembers.length,
            assignedAt: now,
            newMemberDays: NEW_MEMBER_DAYS,
        },
    };
}

// ============================================================
// GET: Fetch coupons and optional member list
// ============================================================

export async function GET(request) {
    try {
        const context = await getAdminDatabase();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        const { db } = context;

        const coupons = await db.collection("coupons")
            .find({})
            .sort({ createdAt: -1 })
            .limit(500)
            .toArray();

        const response = {
            success: true,
            coupons: coupons.map(serializeCoupon),
            total: coupons.length,
        };

        const { searchParams } = new URL(request.url);

        // Include members for Selected Members UI
        if (searchParams.get("includeMembers") === "1") {
            const members = await db.collection("members")
                .find(
                    {
                        role: "member",

                        accountStatus: {
                            $in: eligibleAccountStatuses,
                        },
                    },
                    {
                        projection: {
                            fullName: 1,
                            email: 1,
                            createdAt: 1,
                            joinedAt: 1,
                            registeredAt: 1,
                        },
                    }
                )
                .sort({ fullName: 1 })
                .limit(1000)
                .toArray();

            response.members = members.map((member) => ({
                id: member._id.toString(),

                fullName: member.fullName || "Member",
                email: member.email || "",

                createdAt:
                    getMemberCreatedDate(member)?.toISOString() ||
                    null,
            }));

            response.memberTotal = response.members.length;
        }

        return NextResponse.json(response);

    } catch (error) {
        console.error("Admin coupons GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load coupons.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// POST: Create and distribute coupon
// ============================================================

export async function POST(request) {
    try {
        const context = await getAdminDatabase();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        const body = await request.json();

        const validation = validateCoupon(body);

        if (validation.error) {
            return NextResponse.json(
                {
                    success: false,
                    message: validation.error,
                },
                { status: 400 }
            );
        }

        const { db, session } = context;

        const coupons = db.collection("coupons");

        await coupons.createIndex(
            { code: 1 },
            { unique: true }
        );

        const now = new Date();

        const distributionResult = await prepareDistribution(
            db,
            body.distribution,
            now
        );

        if (distributionResult.error) {
            return NextResponse.json(
                {
                    success: false,
                    message: distributionResult.error,
                },
                { status: 400 }
            );
        }

        const newCoupon = {
            ...validation.coupon,

            distribution: distributionResult.distribution,

            usageCount: 0,
            status: "Active",

            createdBy:
                session.id ||
                session.userId ||
                null,

            createdAt: now,
            updatedAt: now,
        };

        const result = await coupons.insertOne(newCoupon);

        return NextResponse.json(
            {
                success: true,

                message: "Coupon created and distributed successfully.",

                coupon: serializeCoupon({
                    ...newCoupon,
                    _id: result.insertedId,
                }),
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Admin coupons POST error:", error);

        if (error.code === 11000) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This coupon code already exists.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Unable to create coupon.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// PATCH: Activate or deactivate coupon
// ============================================================

export async function PATCH(request) {
    try {
        const context = await getAdminDatabase();

        if (!context) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required.",
                },
                { status: 403 }
            );
        }

        const body = await request.json();

        const id = String(body.id || "");
        const status = body.status;

        if (
            !ObjectId.isValid(id) ||
            !allowedStatuses.includes(status)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid coupon ID or status.",
                },
                { status: 400 }
            );
        }

        const { db } = context;

        const coupons = db.collection("coupons");

        const objectId = new ObjectId(id);

        const coupon = await coupons.findOne({
            _id: objectId,
        });

        if (!coupon) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Coupon not found.",
                },
                { status: 404 }
            );
        }

        const expiryDate = parseDate(coupon.expiresAt);

        if (
            status === "Active" &&
            (!expiryDate || expiryDate <= new Date())
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Expired or invalid coupon cannot be activated.",
                },
                { status: 400 }
            );
        }

        await coupons.updateOne(
            {
                _id: objectId,
            },
            {
                $set: {
                    status,
                    updatedAt: new Date(),
                },
            }
        );

        return NextResponse.json({
            success: true,
            message: `Coupon ${status.toLowerCase()} successfully.`,
        });

    } catch (error) {
        console.error("Admin coupons PATCH error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to update coupon.",
            },
            { status: 500 }
        );
    }
}

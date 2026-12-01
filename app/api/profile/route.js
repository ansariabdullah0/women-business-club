
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Allowed privacy settings
const privacyFields = [
    "showPhone",
    "showEmail",
    "showBusiness",
    "showCity",
];

const defaultPrivacy = {
    showPhone: false,
    showEmail: false,
    showBusiness: true,
    showCity: true,
};

// Business fields that require re-verification when changed
const businessVerificationFields = [
    "businessName",
    "category",
    "city",
    "address",
    "state",
    "pincode",
    "about",
    "website",
    "instagram",
    "linkedin",
    "facebook",
    "whatsapp",
    "products",
    "services",
    "priceRange",
];

// Fields that the member can update
const requiredFields = [
    "fullName",
    "mobile",
    "city",
    "address",
    "businessName",
    "category",
];

const optionalFields = [
    "instagram",
    "linkedin",
    "facebook",
    "whatsapp",
    "website",
    "about",
    "state",
    "pincode",
    "products",
    "services",
    "priceRange",
];

const fieldLimits = {
    fullName: 100,
    mobile: 25,
    city: 100,
    address: 300,
    businessName: 150,
    category: 100,
    instagram: 500,
    linkedin: 500,
    facebook: 500,
    whatsapp: 25,
    website: 500,
    about: 2000,
    state: 100,
    pincode: 12,
    products: 3000,
    services: 3000,
    priceRange: 100,
};

// Safe HTTP/HTTPS URL validation
function isValidProfileUrl(value) {
    if (!value) {
        return true;
    }

    try {
        const parsedUrl = new URL(value);

        return (
            ["http:", "https:"].includes(parsedUrl.protocol) &&
            Boolean(parsedUrl.hostname)
        );
    } catch {
        return false;
    }
}

// Check whether an object is a valid plain object
function isPlainObject(value) {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

// Get authenticated member ObjectId
async function getMemberContext() {
    const session = await getAuthenticatedSession();

    if (!session) {
        return {
            error: "Please login first.",
            status: 401,
        };
    }

    if (
        session.role !== "member" ||
        !ObjectId.isValid(String(session.memberId || ""))
    ) {
        return {
            error: "Access denied.",
            status: 403,
        };
    }

    const memberId = new ObjectId(
        String(session.memberId)
    );

    const client = await clientPromise;

    const db = client.db(
        process.env.DB_NAME || "women_business_club"
    );

    return {
        db,
        memberId,
    };
}

// ============================================================
// GET: Fetch logged-in member profile
// ============================================================

export async function GET() {
    try {
        const context = await getMemberContext();

        if (context.error) {
            return NextResponse.json(
                {
                    success: false,
                    message: context.error,
                },
                { status: context.status }
            );
        }

        const { db, memberId } = context;

        // Return only the fields required by the member profile.
        // Do not expose passwords, tokens or unrelated internal data.
        const member = await db.collection("members").findOne(
            {
                _id: memberId,
                role: "member",
            },
            {
                projection: {
                    fullName: 1,
                    email: 1,
                    mobile: 1,

                    businessName: 1,
                    category: 1,
                    city: 1,
                    address: 1,
                    state: 1,
                    pincode: 1,

                    website: 1,
                    instagram: 1,
                    linkedin: 1,
                    facebook: 1,
                    whatsapp: 1,

                    about: 1,
                    products: 1,
                    services: 1,
                    priceRange: 1,

                    businessVerificationStatus: 1,

                    privacy: 1,

                    profilePhotoId: 1,
                    galleryImageIds: 1,
                },
            }
        );

        if (!member) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member not found.",
                },
                { status: 404 }
            );
        }

        const safePrivacy = {};

        for (const field of privacyFields) {
            safePrivacy[field] =
                typeof member.privacy?.[field] === "boolean"
                    ? member.privacy[field]
                    : defaultPrivacy[field];
        }

        return NextResponse.json({
            success: true,
            message: "Profile fetched successfully.",

            member: {
                ...member,

                _id: member._id.toString(),

                profilePhotoId:
                    member.profilePhotoId?.toString?.() ||
                    member.profilePhotoId ||
                    "",

                galleryImageIds: Array.isArray(
                    member.galleryImageIds
                )
                    ? member.galleryImageIds.map((imageId) =>
                        imageId?.toString?.() || String(imageId)
                    )
                    : [],

                privacy: safePrivacy,

                businessVerificationStatus:
                    member.businessVerificationStatus || "Pending",
            },
        });

    } catch (error) {
        console.error("Profile API GET Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch profile.",
            },
            { status: 500 }
        );
    }
}

// ============================================================
// PUT: Update logged-in member profile
// ============================================================

export async function PUT(request) {
    try {
        const context = await getMemberContext();

        if (context.error) {
            return NextResponse.json(
                {
                    success: false,
                    message: context.error,
                },
                { status: context.status }
            );
        }

        const { db, memberId } = context;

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

        if (!isPlainObject(body)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid profile data.",
                },
                { status: 400 }
            );
        }

        const members = db.collection("members");

        // Fetch existing member details
        const existingMember = await members.findOne({
            _id: memberId,
            role: "member",
        });

        if (!existingMember) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member not found.",
                },
                { status: 404 }
            );
        }

        const updateData = {};

        // ----------------------------------------------------
        // Validate required fields
        // ----------------------------------------------------

        for (const field of requiredFields) {
            if (body[field] === undefined) {
                continue;
            }

            if (typeof body[field] !== "string") {
                return NextResponse.json(
                    {
                        success: false,
                        message: `${field} must be a valid string.`,
                    },
                    { status: 400 }
                );
            }

            const value = body[field].trim();

            if (!value) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `${field} cannot be empty.`,
                    },
                    { status: 400 }
                );
            }

            if (value.length > fieldLimits[field]) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `${field} is too long.`,
                    },
                    { status: 400 }
                );
            }

            updateData[field] = value;
        }

        // ----------------------------------------------------
        // Validate optional fields
        // ----------------------------------------------------

        for (const field of optionalFields) {
            if (body[field] === undefined) {
                continue;
            }

            if (typeof body[field] !== "string") {
                return NextResponse.json(
                    {
                        success: false,
                        message: `${field} must be a string.`,
                    },
                    { status: 400 }
                );
            }

            const value = body[field].trim();

            if (value.length > fieldLimits[field]) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `${field} is too long.`,
                    },
                    { status: 400 }
                );
            }

            updateData[field] = value;
        }

        // ----------------------------------------------------
        // Validate website and social media links
        // ----------------------------------------------------

        const urlFields = [
            "website",
            "instagram",
            "linkedin",
            "facebook",
        ];

        for (const field of urlFields) {
            if (updateData[field] === undefined) {
                continue;
            }

            if (!isValidProfileUrl(updateData[field])) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `Please enter a valid HTTP or HTTPS ${field} link.`,
                    },
                    { status: 400 }
                );
            }
        }

        // ----------------------------------------------------
        // Validate WhatsApp contact
        // ----------------------------------------------------

        if (
            updateData.whatsapp &&
            !/^[+\d][\d\s().-]*$/.test(updateData.whatsapp)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter a valid WhatsApp contact number.",
                },
                { status: 400 }
            );
        }

        // ----------------------------------------------------
        // Validate privacy settings
        // ----------------------------------------------------

        if (body.privacy !== undefined) {
            if (!isPlainObject(body.privacy)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Privacy settings must be an object.",
                    },
                    { status: 400 }
                );
            }

            const privacyKeys = Object.keys(body.privacy);

            const invalidFields = privacyKeys.filter(
                (field) => !privacyFields.includes(field)
            );

            if (invalidFields.length > 0) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid privacy setting provided.",
                    },
                    { status: 400 }
                );
            }

            for (const field of privacyKeys) {
                if (typeof body.privacy[field] !== "boolean") {
                    return NextResponse.json(
                        {
                            success: false,
                            message: `${field} must be true or false.`,
                        },
                        { status: 400 }
                    );
                }
            }

            // Merge with previously saved privacy settings
            // so partial privacy updates do not erase other settings.
            const updatedPrivacy = {};

            for (const field of privacyFields) {
                const existingValue = existingMember.privacy?.[field];

                updatedPrivacy[field] =
                    Object.prototype.hasOwnProperty.call(
                        body.privacy,
                        field
                    )
                        ? body.privacy[field]
                        : typeof existingValue === "boolean"
                            ? existingValue
                            : defaultPrivacy[field];
            }

            updateData.privacy = updatedPrivacy;
        }

        // ----------------------------------------------------
        // Check whether anything was provided
        // ----------------------------------------------------

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "No profile details provided.",
                },
                { status: 400 }
            );
        }

        // ----------------------------------------------------
        // Check duplicate mobile number
        // ----------------------------------------------------

        if (updateData.mobile) {
            const existingMobile = await members.findOne({
                mobile: updateData.mobile,
                _id: { $ne: memberId },
                role: "member",
            });

            if (existingMobile) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This mobile number is already registered.",
                    },
                    { status: 409 }
                );
            }
        }

        // ----------------------------------------------------
        // Check whether important business details changed
        // ----------------------------------------------------

        const businessDetailsChanged =
            businessVerificationFields.some((field) => {
                if (updateData[field] === undefined) {
                    return false;
                }

                const existingValue =
                    field === "about"
                        ? existingMember.about ??
                        existingMember.description ??
                        ""
                        : existingMember[field] ?? "";

                const newValue = updateData[field] ?? "";

                return (
                    String(existingValue).trim() !==
                    String(newValue).trim()
                );
            });

        const now = new Date();

        const fieldsToUpdate = {
            ...updateData,
            updatedAt: now,
        };

        // ----------------------------------------------------
        // Reset business verification when business details change
        // ----------------------------------------------------

        if (businessDetailsChanged) {
            fieldsToUpdate.businessVerificationStatus = "Pending";

            fieldsToUpdate.businessVerificationUpdatedAt = now;

            fieldsToUpdate.businessVerificationUpdatedBy = null;

            fieldsToUpdate.featuredBusiness = false;

            fieldsToUpdate.featuredMonth = null;
        }

        // ----------------------------------------------------
        // Update only the logged-in member
        // ----------------------------------------------------

        const result = await members.updateOne(
            {
                _id: memberId,
                role: "member",
            },
            {
                $set: fieldsToUpdate,
            }
        );

        if (result.matchedCount === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Member not found.",
                },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,

            message: businessDetailsChanged
                ? "Profile updated. Your changed business details are pending admin re-verification."
                : "Profile updated successfully.",

            verificationReset: businessDetailsChanged,
        });

    } catch (error) {
        console.error("Profile API PUT Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to update profile.",
            },
            { status: 500 }
        );
    }
}

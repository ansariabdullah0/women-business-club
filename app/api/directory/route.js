
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Get current month in Indian timezone
function getCurrentMonthKey() {
    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find(
        (part) => part.type === "year"
    )?.value;

    const month = parts.find(
        (part) => part.type === "month"
    )?.value;

    return `${year}-${month}`;
}

// Safely convert profile fields to strings
function getString(value) {
    return typeof value === "string"
        ? value.trim()
        : "";
}

// GET: Fetch verified businesses of active paid members
export async function GET() {
    try {
        const client = await clientPromise;

        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const currentMonth = getCurrentMonthKey();

        const members = await db.collection("members")
            .find(
                {
                    role: "member",
                    accountStatus: "active",
                    membershipStatus: "active",
                    paymentStatus: "paid",

                    businessName: {
                        $exists: true,
                        $nin: ["", null],
                    },

                    businessVerificationStatus: "Verified",
                },
                {
                    // Fetch only the fields needed by the public directory
                    projection: {
                        fullName: 1,
                        businessName: 1,
                        category: 1,
                        city: 1,

                        about: 1,
                        description: 1,

                        products: 1,
                        services: 1,
                        priceRange: 1,

                        website: 1,
                        instagram: 1,
                        linkedin: 1,
                        facebook: 1,
                        whatsapp: 1,

                        mobile: 1,
                        email: 1,

                        privacy: 1,

                        profilePhotoId: 1,
                        galleryImageIds: 1,

                        featuredBusiness: 1,
                        featuredMonth: 1,
                    },
                }
            )
            .sort({ businessVerificationUpdatedAt: -1 })
            .toArray();

        const businesses = members
            .filter((member) => {
                const privacy =
                    member.privacy &&
                        typeof member.privacy === "object" &&
                        !Array.isArray(member.privacy)
                        ? member.privacy
                        : {};

                // Do not show businesses hidden by their owners
                return privacy.showBusiness !== false;
            })
            .map((member) => {
                const privacy =
                    member.privacy &&
                        typeof member.privacy === "object" &&
                        !Array.isArray(member.privacy)
                        ? member.privacy
                        : {};

                const name = getString(member.businessName);

                // Only expose phone when member allows it
                const publicPhone =
                    privacy.showPhone === true
                        ? String(
                            member.whatsapp ||
                            member.mobile ||
                            ""
                        ).replace(/\D/g, "")
                        : "";

                // Only expose email when member allows it
                const publicEmail =
                    privacy.showEmail === true
                        ? getString(member.email)
                        : "";

                // Public business details
                return {
                    id: member._id.toString(),

                    name,
                    owner: getString(member.fullName),

                    initials: name
                        .split(" ")
                        .filter(Boolean)
                        .map((word) => word[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase(),

                    category: getString(member.category),

                    // Respect city privacy setting
                    city:
                        privacy.showCity !== false
                            ? getString(member.city)
                            : "",

                    description:
                        getString(member.about) ||
                        getString(member.description),

                    about:
                        getString(member.about) ||
                        getString(member.description),

                    products: member.products || "",
                    services: member.services || "",
                    priceRange: getString(member.priceRange),

                    // Business website and social media links
                    website: getString(member.website),
                    instagram: getString(member.instagram),
                    linkedin: getString(member.linkedin),
                    facebook: getString(member.facebook),

                    // Contact details based on privacy settings
                    phone: publicPhone,
                    email: publicEmail,

                    // Public business images
                    profilePhotoId:
                        member.profilePhotoId?.toString?.() ||
                        member.profilePhotoId ||
                        "",

                    galleryImageIds: Array.isArray(
                        member.galleryImageIds
                    )
                        ? member.galleryImageIds.map(
                            (imageId) =>
                                imageId?.toString?.() ||
                                String(imageId)
                        )
                        : [],

                    verificationStatus: "Verified",

                    // Featured only for current Indian calendar month
                    isFeatured:
                        member.featuredBusiness === true &&
                        member.featuredMonth === currentMonth,
                };
            });

        // Show featured business first
        businesses.sort(
            (a, b) =>
                Number(b.isFeatured) - Number(a.isFeatured)
        );

        return NextResponse.json({
            success: true,
            businesses,
            currentMonth,
        });

    } catch (error) {
        console.error("Public Directory API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load business directory.",
            },
            { status: 500 }
        );
    }
}

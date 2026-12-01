
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getCurrentMonthKey() {
    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;

    return `${year}-${month}`;
}

// GET: Fetch all member businesses for admin
export async function GET() {
    try {
        const session = await getAuthenticatedSession();

        if (!session || session.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized access." },
                { status: 401 }
            );
        }

        const client = await clientPromise;
        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const currentMonth = getCurrentMonthKey();

        const members = await db.collection("members")
            .find(
                {
                    role: "member",
                    businessName: {
                        $exists: true,
                        $nin: ["", null]
                    }
                },
                {
                    projection: {
                        password: 0
                    }
                }
            )
            .sort({ createdAt: -1 })
            .toArray();

        const businesses = members.map((member) => ({
            id: member._id.toString(),

            ownerName: member.fullName || "",
            email: member.email || "",
            phone: member.mobile || "",

            businessName: member.businessName || "",
            category: member.category || "",
            otherCategory: member.otherCategory || "",

            city: member.city || "",
            state: member.state || "",
            address: member.address || "",
            pincode: member.pincode || "",

            // Business description
            description: member.about || member.description || "",
            about: member.about || member.description || "",

            // Products, services and pricing
            products: member.products || "",
            services: member.services || "",
            priceRange: member.priceRange || "",

            // Business contact and social links
            website: member.website || "",
            instagram: member.instagram || "",
            linkedin: member.linkedin || "",
            facebook: member.facebook || "",
            whatsapp: member.whatsapp || "",

            // Business images
            profilePhotoId:
                typeof member.profilePhotoId === "string"
                    ? member.profilePhotoId
                    : "",

            galleryImageIds: Array.isArray(member.galleryImageIds)
                ? member.galleryImageIds.filter(
                    (id) => typeof id === "string" && id.trim() !== ""
                )
                : [],

            // Verification
            verificationStatus:
                member.businessVerificationStatus || "Pending",

            // Membership details
            accountStatus: member.accountStatus || "pending_payment",
            membershipStatus: member.membershipStatus || "pending_payment",
            paymentStatus: member.paymentStatus || "pending",

            // Featured only for current month
            isFeatured:
                member.featuredBusiness === true &&
                member.featuredMonth === currentMonth,

            featuredMonth: member.featuredMonth || null,

            createdAt: member.createdAt || null
        }));

        return NextResponse.json({
            success: true,
            businesses,
            currentMonth
        });

    } catch (error) {
        console.error("Admin businesses GET error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to fetch businesses." },
            { status: 500 }
        );
    }
}


// PATCH: Update verification or featured status
export async function PATCH(request) {
    try {
        const session = await getAuthenticatedSession();

        if (!session || session.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized access." },
                { status: 401 }
            );
        }

        const body = await request.json();

        const memberId = String(body.memberId || body.id || "");

        if (!ObjectId.isValid(memberId)) {
            return NextResponse.json(
                { success: false, message: "Invalid member ID." },
                { status: 400 }
            );
        }

        const client = await clientPromise;
        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const members = db.collection("members");
        const objectId = new ObjectId(memberId);

        // FEATURE OR REMOVE FEATURED BUSINESS
        if (
            body.action === "feature" ||
            body.action === "removeFeatured"
        ) {
            const member = await members.findOne({
                _id: objectId,
                role: "member",
                businessName: {
                    $exists: true,
                    $nin: ["", null]
                }
            });

            if (!member) {
                return NextResponse.json(
                    { success: false, message: "Business not found." },
                    { status: 404 }
                );
            }

            if (body.action === "feature") {
                // Business must have an active paid membership
                if (
                    member.accountStatus !== "active" ||
                    member.membershipStatus !== "active" ||
                    member.paymentStatus !== "paid"
                ) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: "Only active and paid members can be featured."
                        },
                        { status: 400 }
                    );
                }

                // Business must be verified
                if (member.businessVerificationStatus !== "Verified") {
                    return NextResponse.json(
                        {
                            success: false,
                            message: "Only verified businesses can be featured."
                        },
                        { status: 400 }
                    );
                }

                const currentMonth = getCurrentMonthKey();
                const now = new Date();

                // Remove previous featured selection for this month
                await members.updateMany(
                    {
                        role: "member",
                        featuredBusiness: true,
                        featuredMonth: currentMonth
                    },
                    {
                        $set: {
                            featuredBusiness: false,
                            updatedAt: now
                        }
                    }
                );

                // Feature selected verified and active business
                const result = await members.updateOne(
                    {
                        _id: objectId,
                        role: "member",
                        accountStatus: "active",
                        membershipStatus: "active",
                        paymentStatus: "paid",
                        businessVerificationStatus: "Verified"
                    },
                    {
                        $set: {
                            featuredBusiness: true,
                            featuredMonth: currentMonth,
                            featuredBusinessAt: now,
                            updatedAt: now
                        }
                    }
                );

                if (result.matchedCount === 0) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: "Business is no longer eligible to be featured."
                        },
                        { status: 400 }
                    );
                }

                return NextResponse.json({
                    success: true,
                    message: "Business featured successfully for this month."
                });
            }

            // Remove featured status
            await members.updateOne(
                {
                    _id: objectId,
                    role: "member"
                },
                {
                    $set: {
                        featuredBusiness: false,
                        featuredMonth: null,
                        updatedAt: new Date()
                    }
                }
            );

            return NextResponse.json({
                success: true,
                message: "Featured status removed successfully."
            });
        }

        // BUSINESS VERIFICATION
        const status = body.status;
        const allowedStatuses = ["Verified", "Pending", "Rejected"];

        if (!allowedStatuses.includes(status)) {
            return NextResponse.json(
                { success: false, message: "Invalid business status." },
                { status: 400 }
            );
        }

        const now = new Date();

        const updateFields = {
            businessVerificationStatus: status,
            businessVerificationUpdatedAt: now,
            businessVerificationUpdatedBy:
                session.id || session.userId || null,
            updatedAt: now
        };

        // Remove featured status if business is not verified
        if (status !== "Verified") {
            updateFields.featuredBusiness = false;
            updateFields.featuredMonth = null;
        }

        const result = await members.updateOne(
            {
                _id: objectId,
                role: "member",
                businessName: {
                    $exists: true,
                    $nin: ["", null]
                }
            },
            {
                $set: updateFields
            }
        );

        if (result.matchedCount === 0) {
            return NextResponse.json(
                { success: false, message: "Business not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: `Business status updated to ${status}.`
        });

    } catch (error) {
        console.error("Admin businesses PATCH error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to update business." },
            { status: 500 }
        );
    }
}

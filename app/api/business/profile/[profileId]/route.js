
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cleanText(value, maxLength = 3000) {
    return String(value || "").trim().slice(0, maxLength);
}

function getPrivacySettings(privacy = {}) {
    return {
        showPhone: privacy.showPhone === true,
        showEmail: privacy.showEmail === true,
        showBusiness: privacy.showBusiness !== false,
        showCity: privacy.showCity === true,
    };
}

function privateResponse(message, status) {
    return NextResponse.json(
        {
            success: false,
            message,
        },
        {
            status,
            headers: {
                "Cache-Control": "no-store",
            },
        }
    );
}

// GET: PUBLIC BUSINESS PROFILE
export async function GET(request, context) {
    try {
        const { profileId } = await context.params;

        // Generated profile IDs are 48 hexadecimal characters.
        if (
            !profileId ||
            !/^[a-f0-9]{48}$/i.test(profileId)
        ) {
            return privateResponse(
                "Invalid business profile link.",
                400
            );
        }

        const client = await clientPromise;
        const db = client.db(
            process.env.DB_NAME || "women_business_club"
        );

        const registration = await db
            .collection("eventRegistrations")
            .findOne({
                businessProfileId: profileId,
            });

        if (!registration) {
            return privateResponse(
                "Business profile not found.",
                404
            );
        }

        // Do not show cancelled registrations.
        if (
            String(registration.status || "").toLowerCase() ===
            "cancelled"
        ) {
            return privateResponse(
                "This business profile is no longer available.",
                404
            );
        }

        let profile = {
            fullName: cleanText(registration.fullName, 100),
            attendeeType: registration.attendeeType || "Non-Member",

            businessName: cleanText(
                registration.businessName,
                150
            ),

            businessCategory: cleanText(
                registration.businessCategory,
                150
            ),

            businessDescription: cleanText(
                registration.businessDescription,
                3000
            ),

            website: cleanText(registration.website, 300),
            instagram: cleanText(registration.instagram, 150),

            city: "",
            phone: "",
            email: "",
        };

        let privacy = getPrivacySettings(
            registration.privacy || {}
        );

        // MEMBER PROFILE: FETCH LATEST DETAILS AND PRIVACY SETTINGS
        if (
            registration.attendeeType === "Member" &&
            registration.memberId
        ) {
            let memberId = registration.memberId;

            if (
                typeof memberId === "string" &&
                ObjectId.isValid(memberId)
            ) {
                memberId = new ObjectId(memberId);
            }

            const member = await db.collection("members").findOne({
                _id: memberId,
            });

            if (!member) {
                return privateResponse(
                    "Member profile is no longer available.",
                    404
                );
            }

            privacy = getPrivacySettings(
                member.privacy || registration.privacy || {}
            );

            profile.fullName = cleanText(
                member.fullName || registration.fullName,
                100
            );

            profile.attendeeType = "Member";

            profile.businessName = cleanText(
                member.businessName,
                150
            );

            profile.businessCategory = cleanText(
                member.category || member.businessCategory,
                150
            );

            profile.businessDescription = cleanText(
                member.about ||
                member.businessDescription ||
                member.description,
                3000
            );

            profile.website = cleanText(member.website, 300);

            profile.instagram = cleanText(
                member.instagram || member.instagramHandle,
                150
            );

            profile.city = cleanText(member.city, 100);

            profile.phone = cleanText(member.mobile, 20);

            profile.email = cleanText(member.email, 254);
        }

        // NON-MEMBER: BUSINESS INFORMATION FROM EVENT REGISTRATION
        // Contact details remain hidden because registration privacy
        // defaults showPhone=false and showEmail=false.

        if (!privacy.showBusiness) {
            profile.businessName = "";
            profile.businessCategory = "";
            profile.businessDescription = "";
            profile.website = "";
            profile.instagram = "";
        }

        if (!privacy.showCity) {
            profile.city = "";
        }

        if (!privacy.showPhone) {
            profile.phone = "";
        }

        if (!privacy.showEmail) {
            profile.email = "";
        }

        return NextResponse.json(
            {
                success: true,
                profile: {
                    fullName: profile.fullName,
                    attendeeType: profile.attendeeType,

                    businessName: profile.businessName,
                    businessCategory: profile.businessCategory,
                    businessDescription: profile.businessDescription,

                    website: profile.website,
                    instagram: profile.instagram,

                    city: profile.city,
                    phone: profile.phone,
                    email: profile.email,

                    privacy,
                },
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );

    } catch (error) {
        console.error(
            "Public business profile API error:",
            error
        );

        return privateResponse(
            "Unable to load this business profile.",
            500
        );
    }
}

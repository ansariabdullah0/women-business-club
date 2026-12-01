import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedSession } from "@/lib/auth";
import MemberCoupons from "@/components/dashboard/MemberCoupons";

export default async function DashboardPage() {
    const session = await getAuthenticatedSession();

    if (!session || !session.memberId) {
        redirect("/login");
    }

    const client = await clientPromise;
    const db = client.db(
        process.env.DB_NAME || "women_business_club"
    );

    const member = await db.collection("members").findOne({
        _id: new ObjectId(session.memberId)
    });

    if (!member) {
        redirect("/login");
    }

    const isActive =
        member.accountStatus === "active" &&
        member.membershipStatus === "active" &&
        member.paymentStatus === "paid";

    const membershipPlan = member.membershipPlan
        ? member.membershipPlan.charAt(0).toUpperCase() +
        member.membershipPlan.slice(1)
        : "Not Selected";

    const expiryDate = member.membershipExpiryDate
        ? new Date(member.membershipExpiryDate).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        )
        : "Not Available";

    // WhatsApp Community Link
    const rawWhatsAppLink =
        process.env.WHATSAPP_COMMUNITY_LINK?.trim();

    let whatsappCommunityLink = null;

    try {
        if (rawWhatsAppLink) {
            const parsedUrl = new URL(rawWhatsAppLink);

            if (
                parsedUrl.protocol === "https:" &&
                parsedUrl.hostname === "chat.whatsapp.com"
            ) {
                whatsappCommunityLink = parsedUrl.toString();
            }
        }
    } catch {
        whatsappCommunityLink = null;
    }

    return (
        <div className="mx-auto max-w-6xl space-y-8">

            {/* Welcome Section */}
            <section>
                <p className="text-sm font-semibold tracking-wider text-[#a34f75]">
                    MEMBER DASHBOARD
                </p>

                <h1 className="mt-2 text-3xl font-bold text-[#512d40]">
                    Welcome Back!
                </h1>

                <p className="mt-2 text-sm text-[#876d7a]">
                    Manage your membership and business profile from one place.
                </p>
            </section>

            {/* Membership Overview */}
            <section>
                <h2 className="mb-4 text-xl font-bold text-[#512d40]">
                    Membership Overview
                </h2>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    {/* Membership Status */}
                    <div className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm">
                        <p className="text-sm text-[#987b89]">
                            Membership Status
                        </p>

                        <h3 className="mt-3 text-2xl font-bold text-[#a34f75]">
                            {isActive ? "Active" : "Not Activated"}
                        </h3>

                        <p className="mt-2 text-xs text-[#987b89]">
                            {isActive
                                ? "Your membership is successfully activated."
                                : "Your membership is not active yet."
                            }
                        </p>
                    </div>

                    {/* Membership Plan */}
                    <div className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm">
                        <p className="text-sm text-[#987b89]">
                            Membership Plan
                        </p>

                        <h3 className="mt-3 text-2xl font-bold text-[#512d40]">
                            {membershipPlan}
                        </h3>

                        <p className="mt-2 text-xs text-[#987b89]">
                            Your selected membership plan.
                        </p>
                    </div>

                    {/* Membership Expiry */}
                    <div className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm">
                        <p className="text-sm text-[#987b89]">
                            Membership Expiry
                        </p>

                        <h3 className="mt-3 text-2xl font-bold text-[#512d40]">
                            {expiryDate}
                        </h3>

                        <p className="mt-2 text-xs text-[#987b89]">
                            Your membership expiry date.
                        </p>
                    </div>

                </div>
            </section>

            {/* My Coupons */}
            <MemberCoupons />

            {/* Digital Member ID */}
            <section>
                <h2 className="mb-4 text-xl font-bold text-[#512d40]">
                    Digital Member ID
                </h2>

                <div className="max-w-xl rounded-2xl bg-gradient-to-r from-[#713650] to-[#a34f75] p-6 text-white shadow-lg">

                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold tracking-wider">
                                WOMEN BUSINESS CLUB
                            </p>

                            <p className="mt-1 text-xs text-white/70">
                                DIGITAL MEMBERSHIP CARD
                            </p>
                        </div>

                        <svg
                            width="30"
                            height="30"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="12" cy="8" r="4" />
                            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                        </svg>
                    </div>

                    <div className="mt-8">
                        <p className="text-xs text-white/70">
                            MEMBER NAME
                        </p>

                        <h3 className="mt-1 text-xl font-bold">
                            {member.fullName || "Member"}
                        </h3>
                    </div>

                    <div className="mt-6 border-t border-white/20 pt-4">
                        <p className="text-xs text-white/70">
                            MEMBER ID
                        </p>

                        <p className="mt-1 text-sm font-semibold">
                            {member.memberCode || "Not Generated"}
                        </p>
                    </div>

                    <p className="mt-5 text-xs text-white/70">
                        {isActive
                            ? "Your membership is active. Welcome to Women Business Club."
                            : "Your official digital member card will be available after membership activation."
                        }
                    </p>

                </div>
            </section>

            {/* WhatsApp Community */}
            {isActive && (
                <section>
                    <h2 className="mb-4 text-xl font-bold text-[#512d40]">
                        WhatsApp Community
                    </h2>

                    <div className="flex flex-col gap-4 rounded-2xl border border-[#e4eee6] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <h3 className="text-lg font-bold text-[#512d40]">
                                Join Women Business Club
                            </h3>

                            <p className="mt-2 max-w-xl text-sm text-[#987b89]">
                                Connect with women entrepreneurs, share
                                business opportunities, learn and grow
                                together with our community.
                            </p>
                        </div>

                        {whatsappCommunityLink ? (
                            <a
                                href={whatsappCommunityLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1ebe5d]"
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    aria-hidden="true"
                                >
                                    <path d="M12.04 2a9.87 9.87 0 0 0-8.48 14.92L2 22l5.25-1.38A10 10 0 1 0 12.04 2Zm0 18.2a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.12.82.83-3.04-.2-.31A8.18 8.18 0 1 1 12.04 20.2Zm4.5-6.14c-.25-.13-1.49-.74-1.72-.82-.23-.08-.4-.12-.56.13-.17.25-.65.82-.8.98-.15.17-.3.19-.55.06-.25-.13-1.07-.4-2.04-1.25-.75-.66-1.26-1.48-1.41-1.73-.15-.25-.02-.39.11-.52.11-.11.25-.3.38-.44.12-.15.16-.25.25-.42.08-.17.04-.32-.02-.45-.06-.12-.56-1.36-.77-1.86-.2-.48-.41-.41-.56-.42h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.44 1.03 2.61c.12.17 1.78 2.72 4.31 3.82.6.26 1.07.42 1.44.54.6.19 1.15.16 1.59.1.48-.07 1.49-.61 1.7-1.2.21-.59.21-1.09.15-1.2-.06-.1-.23-.17-.48-.3Z" />
                                </svg>

                                Join WhatsApp Community
                            </a>
                        ) : (
                            <p className="text-sm text-[#987b89]">
                                Community joining link is currently unavailable.
                                Please contact support.
                            </p>
                        )}

                    </div>
                </section>
            )}

        </div>
    );
}
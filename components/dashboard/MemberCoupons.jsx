
"use client";

import { useEffect, useState } from "react";

function formatDate(value) {
    if (!value) return "Not Available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not Available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(value || 0));
}

export default function MemberCoupons() {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [copiedCode, setCopiedCode] = useState("");

    // Fetch available member coupons
    useEffect(() => {
        let mounted = true;

        async function fetchCoupons() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    "/api/member/coupons",
                    {
                        cache: "no-store",
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Unable to load coupons."
                    );
                }

                if (mounted) {
                    setCoupons(data.coupons || []);
                }

            } catch (error) {
                if (mounted) {
                    setError(error.message);
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        fetchCoupons();

        return () => {
            mounted = false;
        };
    }, []);

    // Copy coupon code
    async function copyCouponCode(code) {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedCode(code);
        } catch {
            setError(
                "Unable to copy coupon code. Please copy it manually."
            );
        }
    }

    return (
        <section>
            {/* Heading */}
            <div className="mb-4">
                <h2 className="text-xl font-bold text-[#512d40]">
                    My Coupons
                </h2>

                <p className="mt-1 text-sm text-[#987b89]">
                    View promotional discounts available for your membership.
                </p>
            </div>

            {/* Loading */}
            {loading && (
                <div className="rounded-2xl border border-[#f0dfe7] bg-white px-6 py-10 text-center shadow-sm">
                    <p className="text-sm text-[#987b89]">
                        Loading your coupons...
                    </p>
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* No Coupons */}
            {!loading && !error && coupons.length === 0 && (
                <div className="rounded-2xl border border-[#f0dfe7] bg-white px-6 py-10 text-center shadow-sm">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f8edf2] text-[#8b4565]">
                        <svg
                            width="26"
                            height="26"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M3 8V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3" />
                            <path d="M3 8a2 2 0 0 0 0 4v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4a2 2 0 0 0 0-4" />
                            <path d="M13 7v2m0 3v2m0 3v1" />
                        </svg>
                    </div>

                    <h3 className="mt-4 font-semibold text-[#512d40]">
                        No Coupons Available
                    </h3>

                    <p className="mt-2 text-sm text-[#987b89]">
                        Coupons assigned to your account will appear here.
                    </p>

                </div>
            )}

            {/* Coupon List */}
            {!loading && !error && coupons.length > 0 && (
                <div className="grid gap-5 md:grid-cols-2">

                    {coupons.map((coupon) => (
                        <div
                            key={coupon.id}
                            className="overflow-hidden rounded-2xl border border-[#f0dfe7] bg-white shadow-sm"
                        >

                            {/* Coupon Header */}
                            <div className="border-b border-[#f0dfe7] bg-[#fdf8fb] p-5">

                                <div className="flex items-start justify-between gap-3">

                                    <div>
                                        <p className="text-xs font-semibold tracking-wider text-[#a34f75]">
                                            WOMEN BUSINESS CLUB
                                        </p>

                                        <h3 className="mt-2 text-xl font-bold text-[#512d40]">
                                            {coupon.code}
                                        </h3>

                                        <p className="mt-1 text-xs text-[#987b89]">
                                            {coupon.description || "Special membership offer"}
                                        </p>
                                    </div>

                                    <div className="shrink-0 rounded-xl bg-[#713650] px-3 py-2 text-center text-white">
                                        <p className="text-lg font-bold">
                                            {coupon.discountType === "Percentage"
                                                ? `${coupon.discountValue}%`
                                                : formatCurrency(coupon.discountValue)}
                                        </p>

                                        <p className="text-[10px] font-semibold">
                                            OFF
                                        </p>
                                    </div>

                                </div>

                                {/* Copy Code */}
                                <button
                                    type="button"
                                    onClick={() => copyCouponCode(coupon.code)}
                                    className="mt-4 rounded-lg border border-[#8b4565] px-4 py-2 text-xs font-semibold text-[#8b4565] transition hover:bg-[#8b4565] hover:text-white"
                                >
                                    {copiedCode === coupon.code
                                        ? "Copied!"
                                        : "Copy Coupon Code"}
                                </button>

                            </div>

                            {/* Coupon Details */}
                            <div className="space-y-3 p-5">

                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="text-[#987b89]">
                                        Applies To
                                    </span>

                                    <span className="font-semibold text-[#512d40]">
                                        {coupon.appliesTo}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="text-[#987b89]">
                                        Eligible Plans
                                    </span>

                                    <span className="text-right font-semibold text-[#512d40]">
                                        {coupon.eligiblePlans?.length > 0
                                            ? coupon.eligiblePlans.join(", ")
                                            : "All Plans"}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="text-[#987b89]">
                                        Minimum Order
                                    </span>

                                    <span className="font-semibold text-[#512d40]">
                                        {formatCurrency(coupon.minOrderAmount)}
                                    </span>
                                </div>

                                {coupon.maxDiscount !== null && (
                                    <div className="flex justify-between gap-3 text-sm">
                                        <span className="text-[#987b89]">
                                            Maximum Discount
                                        </span>

                                        <span className="font-semibold text-[#512d40]">
                                            {formatCurrency(coupon.maxDiscount)}
                                        </span>
                                    </div>
                                )}

                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="text-[#987b89]">
                                        Per Member Limit
                                    </span>

                                    <span className="font-semibold text-[#512d40]">
                                        {coupon.perUserLimit ?? "Unlimited"}
                                    </span>
                                </div>

                                {coupon.remainingForMember !== null && (
                                    <div className="flex justify-between gap-3 text-sm">
                                        <span className="text-[#987b89]">
                                            Remaining Uses
                                        </span>

                                        <span className="font-semibold text-[#512d40]">
                                            {coupon.remainingForMember}
                                        </span>
                                    </div>
                                )}

                                {coupon.usageLimit !== null && (
                                    <div className="flex justify-between gap-3 text-sm">
                                        <span className="text-[#987b89]">
                                            Total Usage
                                        </span>

                                        <span className="font-semibold text-[#512d40]">
                                            {coupon.usageCount} / {coupon.usageLimit}
                                        </span>
                                    </div>
                                )}

                                <div className="border-t border-dashed border-[#e8d5df] pt-3">

                                    <p className="text-xs text-[#987b89]">
                                        Valid Until
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-[#512d40]">
                                        {formatDate(coupon.expiresAt)}
                                    </p>

                                </div>

                            </div>

                        </div>
                    ))}

                </div>
            )}

        </section>
    );
}

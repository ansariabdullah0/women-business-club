"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const plans = [
    {
        name: "Starter",
        price: "₹999",
        amount: 999,
        period: "/ year",
        benefits: [
            "WhatsApp community access",
            "Basic business directory listing",
            "Member meetup pricing",
            "Digital member ID",
        ],
    },
    {
        name: "Growth",
        price: "₹1,999",
        amount: 1999,
        period: "/ year",
        popular: true,
        benefits: [
            "All Starter benefits",
            "Featured directory listing",
            "One free meetup",
            "Social media shoutout",
            "Member resources access",
        ],
    },
    {
        name: "Premium",
        price: "₹3,999",
        amount: 3999,
        period: "/ year",
        benefits: [
            "All Growth benefits",
            "Three free meetups",
            "Priority exhibition stall",
            "Mentorship opportunities",
            "Business spotlight",
        ],
    },
];

const initialMembership = {
    plan: "",
    status: "not_activated",
    paymentStatus: "",
    amount: null,
    startDate: null,
    expiryDate: null,
    paymentHistory: [],
};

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

function formatAmount(value) {
    if (value === null || value === undefined || value === "") {
        return "Not Available";
    }

    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return "Not Available";
    }

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    });
}

function formatStatus(value) {
    if (!value) return "Not Available";

    const status = String(value)
        .replaceAll("_", " ")
        .replaceAll("-", " ");

    return status.replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
    );
}

function getStatusStyle(status) {
    const value = String(status || "").toLowerCase();

    if (value === "active") {
        return "bg-green-50 text-green-700";
    }

    if (
        value === "pending_payment" ||
        value === "pending" ||
        value === "not_activated"
    ) {
        return "bg-amber-50 text-amber-700";
    }

    if (value === "expired" || value === "suspended") {
        return "bg-red-50 text-red-700";
    }

    return "bg-gray-100 text-gray-700";
}

export default function MembershipPage() {
    const [membership, setMembership] = useState(initialMembership);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Load membership from MongoDB
    useEffect(() => {
        let cancelled = false;

        const fetchMembership = async () => {
            try {
                setIsLoading(true);
                setError("");

                const response = await fetch("/api/membership", {
                    cache: "no-store",
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to load membership."
                    );
                }

                if (!cancelled) {
                    setMembership({
                        ...initialMembership,
                        ...(data.membership || {}),
                        paymentHistory: Array.isArray(
                            data.membership?.paymentHistory
                        )
                            ? data.membership.paymentHistory
                            : [],
                    });
                }

            } catch (error) {
                if (!cancelled) {
                    setError(
                        error.message || "Unable to load membership."
                    );
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        fetchMembership();

        return () => {
            cancelled = true;
        };
    }, []);

    const currentPlan = plans.find(
        (plan) =>
            plan.name.toLowerCase() ===
            String(membership.plan || "").toLowerCase()
    );

    const paymentHistory = membership.paymentHistory || [];

    if (isLoading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-sm font-medium text-gray-500">
                    Loading your membership...
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl space-y-8">

            {/* Page Header */}
            <div>
                <p className="text-sm font-semibold text-[#a34f75]">
                    MEMBER AREA
                </p>

                <h1 className="mt-1 text-3xl font-bold text-[#512d40]">
                    My Membership
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    View your membership details, benefits and payment history.
                </p>
            </div>

            {/* Error Message */}
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Current Membership */}
            <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-[#512d40]">
                            Current Membership
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Your membership overview.
                        </p>
                    </div>

                    <span
                        className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(
                            membership.status
                        )}`}
                    >
                        {formatStatus(membership.status)}
                    </span>
                </div>

                <div className="mt-7 grid gap-5 sm:grid-cols-3">

                    {/* Plan */}
                    <div className="rounded-xl bg-[#fff8fb] p-5">
                        <p className="text-sm text-gray-500">
                            Membership Plan
                        </p>

                        <h3 className="mt-2 text-lg font-bold text-[#512d40]">
                            {membership.plan || "Not Selected"}
                        </h3>

                        <p className="mt-1 text-sm text-[#8b4565]">
                            {currentPlan?.price ||
                                formatAmount(membership.amount)}
                        </p>
                    </div>

                    {/* Start Date */}
                    <div className="rounded-xl bg-[#fff8fb] p-5">
                        <p className="text-sm text-gray-500">
                            Start Date
                        </p>

                        <h3 className="mt-2 text-lg font-bold text-[#512d40]">
                            {formatDate(membership.startDate)}
                        </h3>
                    </div>

                    {/* Expiry Date */}
                    <div className="rounded-xl bg-[#fff8fb] p-5">
                        <p className="text-sm text-gray-500">
                            Expiry Date
                        </p>

                        <h3 className="mt-2 text-lg font-bold text-[#512d40]">
                            {formatDate(membership.expiryDate)}
                        </h3>
                    </div>
                </div>

                {/* Payment Status */}
                <div className="mt-6 rounded-xl border border-[#f0dfe7] bg-[#fffafc] p-5">
                    <h3 className="font-semibold text-[#512d40]">
                        Payment Information
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-gray-600">
                            Payment Status
                        </p>

                        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                            {membership.paymentStatus
                                ? formatStatus(membership.paymentStatus)
                                : "Awaiting Payment"}
                        </span>
                    </div>

                    {membership.status !== "active" && (
                        <div className="mt-4 border-t border-[#f0dfe7] pt-4">
                            <h4 className="font-semibold text-[#512d40]">
                                {membership.plan
                                    ? "Your selected plan is awaiting activation"
                                    : "Activate Your Membership"}
                            </h4>

                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                {membership.plan
                                    ? "Your selected plan has been saved. Membership benefits will become active after successful payment confirmation."
                                    : "Choose a membership plan to access Women Business Club member benefits and community."}
                            </p>

                            <Link
                                href="/membership"
                                className="mt-4 inline-flex rounded-xl bg-[#8b4565] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#713650]"
                            >
                                Explore Membership Plans
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {/* Membership Plans */}
            <section>
                <div className="mb-5">
                    <h2 className="text-xl font-bold text-[#512d40]">
                        Membership Plans
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Explore the available membership options.
                    </p>
                </div>

                <div className="grid gap-5 lg:grid-cols-3">
                    {plans.map((plan) => (
                        <div
                            key={plan.name}
                            className={`relative rounded-2xl border bg-white p-6 shadow-sm ${plan.popular
                                ? "border-[#a34f75] ring-1 ring-[#a34f75]"
                                : "border-[#f0dfe7]"
                                }`}
                        >
                            {plan.popular && (
                                <span className="mb-4 inline-block rounded-full bg-[#f8edf2] px-3 py-1 text-xs font-bold text-[#8b4565]">
                                    POPULAR PLAN
                                </span>
                            )}

                            <h3 className="text-xl font-bold text-[#512d40]">
                                {plan.name}
                            </h3>

                            <div className="mt-3">
                                <span className="text-3xl font-bold text-[#8b4565]">
                                    {plan.price}
                                </span>

                                <span className="text-sm text-gray-500">
                                    {plan.period}
                                </span>
                            </div>

                            <div className="my-6 border-t border-gray-100" />

                            <p className="mb-4 text-sm font-semibold text-gray-700">
                                Plan Benefits
                            </p>

                            <ul className="space-y-3">
                                {plan.benefits.map((benefit) => (
                                    <li
                                        key={benefit}
                                        className="flex items-start gap-2 text-sm text-gray-600"
                                    >
                                        <span className="mt-0.5 text-[#a34f75]">
                                            ✓
                                        </span>

                                        {benefit}
                                    </li>
                                ))}
                            </ul>

                            <Link
                                href="/membership"
                                className="mt-7 block rounded-xl border border-[#8b4565] px-4 py-3 text-center text-sm font-semibold text-[#8b4565] transition hover:bg-[#8b4565] hover:text-white"
                            >
                                View Plan Details
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            {/* Payment History */}
            <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">

                <h2 className="text-xl font-bold text-[#512d40]">
                    Payment History
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    View your previous membership payments and invoices.
                </p>

                {paymentHistory.length > 0 ? (
                    <div className="mt-6 overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50 text-gray-600">
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Plan</th>
                                    <th className="p-4">Amount</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Invoice</th>
                                </tr>
                            </thead>

                            <tbody>
                                {paymentHistory.map((payment, index) => (
                                    <tr
                                        key={payment.id || index}
                                        className="border-b border-gray-100"
                                    >
                                        <td className="p-4 text-gray-600">
                                            {formatDate(payment.date)}
                                        </td>

                                        <td className="p-4 font-medium text-[#512d40]">
                                            {payment.plan || "Membership"}
                                        </td>

                                        <td className="p-4 text-gray-600">
                                            {formatAmount(payment.amount)}
                                        </td>

                                        <td className="p-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                                                    payment.status
                                                )}`}
                                            >
                                                {formatStatus(payment.status)}
                                            </span>
                                        </td>

                                        <td className="p-4 text-gray-600">
                                            {payment.invoiceNumber ||
                                                "Not Available"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="mt-6 rounded-xl bg-gray-50 px-5 py-10 text-center">

                        <div className="mb-3 flex justify-center text-gray-400">
                            <svg
                                width="36"
                                height="36"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect
                                    x="2"
                                    y="5"
                                    width="20"
                                    height="14"
                                    rx="2"
                                />
                                <path d="M2 10h20M7 15h3" />
                            </svg>
                        </div>

                        <h3 className="font-semibold text-gray-700">
                            No Payment Records
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Your payment history will appear here after a
                            successful payment has been recorded.
                        </p>
                    </div>
                )}
            </section>

            {/* Membership Benefits */}
            <section className="rounded-2xl bg-[#542642] p-6 text-white sm:p-8">

                <h2 className="text-xl font-bold">
                    Be Part of a Growing Business Community
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
                    Connect with women entrepreneurs, attend business events,
                    discover opportunities and grow your business with
                    Women Business Club.
                </p>

                <Link
                    href="/events"
                    className="mt-5 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#542642] transition hover:bg-[#f8edf2]"
                >
                    Explore Events
                </Link>
            </section>

            <p className="text-xs text-gray-400">
                Membership plan and status are loaded from your account.
                Payment history will appear when payment records are saved.
            </p>
        </div>
    );
}
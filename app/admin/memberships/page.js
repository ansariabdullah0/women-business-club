
"use client";

import { useCallback, useEffect, useState } from "react";

const defaultPlans = [
    { name: "Starter", price: 999 },
    { name: "Growth", price: 1999 },
    { name: "Premium", price: 3999 },
];

function formatDate(dateValue) {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatPrice(amount) {
    if (amount === null || amount === undefined || amount === "") {
        return "Not available";
    }

    return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function paymentStyle(status) {
    if (status === "Paid") {
        return "bg-green-100 text-green-700";
    }

    if (status === "Pending") {
        return "bg-yellow-100 text-yellow-700";
    }

    if (status === "Refunded") {
        return "bg-blue-100 text-blue-700";
    }

    return "bg-red-100 text-red-700";
}

function membershipStyle(status) {
    if (status === "Active") {
        return "bg-green-100 text-green-700";
    }

    if (status === "Expired" || status === "Cancelled") {
        return "bg-red-100 text-red-700";
    }

    if (status === "Suspended") {
        return "bg-gray-200 text-gray-700";
    }

    return "bg-yellow-100 text-yellow-700";
}

export default function MembershipsPage() {
    const [memberships, setMemberships] = useState([]);
    const [plans, setPlans] = useState(defaultPlans);

    const [search, setSearch] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("All");

    const [selectedMembership, setSelectedMembership] = useState(null);

    const [summary, setSummary] = useState({
        totalMembers: 0,
        paidCount: 0,
        pendingCount: 0,
        failedCount: 0,
        totalRevenue: 0,
    });

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    // Load membership records from MongoDB
    const loadMemberships = useCallback(async () => {
        try {
            setLoadError("");

            const response = await fetch(
                "/api/admin/memberships",
                {
                    method: "GET",
                    cache: "no-store",
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load memberships."
                );
            }

            setMemberships(
                Array.isArray(data.memberships)
                    ? data.memberships
                    : []
            );

            setPlans(
                Array.isArray(data.plans)
                    ? data.plans
                    : defaultPlans
            );

            setSummary(
                data.summary || {
                    totalMembers: 0,
                    paidCount: 0,
                    pendingCount: 0,
                    failedCount: 0,
                    totalRevenue: 0,
                }
            );

        } catch (error) {
            console.error("Membership loading error:", error);

            setLoadError(
                error.message || "Unable to load membership records."
            );

        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMemberships();
    }, [loadMemberships]);

    // Search and filter
    const filteredMemberships = memberships.filter((item) => {
        const searchText = search.toLowerCase();

        const matchesSearch = [
            item.name,
            item.email,
            item.id,
            item.memberCode,
            item.plan,
        ].some((value) =>
            String(value || "").toLowerCase().includes(searchText)
        );

        const matchesPayment =
            paymentFilter === "All" ||
            item.paymentStatus === paymentFilter;

        return matchesSearch && matchesPayment;
    });

    return (
        <div className="space-y-8">

            {/* Page Heading */}
            <div>
                <h1 className="text-2xl font-bold text-[#542642]">
                    Membership & Payments
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Manage membership records and monitor payment information.
                </p>
            </div>

            {/* Load Error */}
            {loadError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {loadError}

                    <button
                        type="button"
                        onClick={loadMemberships}
                        className="ml-2 font-semibold underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Verified Revenue
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-[#542642]">
                        {formatPrice(summary.totalRevenue)}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Paid Payments
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-green-600">
                        {summary.paidCount}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Pending Payments
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-yellow-600">
                        {summary.pendingCount}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Failed Payments
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-red-600">
                        {summary.failedCount}
                    </h2>
                </div>

            </div>

            {/* Membership Plans */}
            <section>

                <h2 className="mb-4 text-lg font-bold text-[#542642]">
                    Available Membership Plans
                </h2>

                <div className="grid gap-5 md:grid-cols-3">

                    {plans.map((plan) => (
                        <div
                            key={plan.name}
                            className="rounded-xl border bg-white p-6 shadow-sm"
                        >

                            <h3 className="text-lg font-bold text-[#542642]">
                                {plan.name}
                            </h3>

                            <p className="mt-3 text-3xl font-bold text-gray-800">
                                {formatPrice(plan.price)}

                                <span className="text-sm font-normal text-gray-500">
                                    /year
                                </span>
                            </p>

                            <p className="mt-3 text-sm text-gray-500">
                                Annual membership plan
                            </p>

                        </div>
                    ))}

                </div>

            </section>

            {/* Membership Records */}
            <section className="rounded-xl border bg-white p-5 shadow-sm">

                <div className="mb-5">

                    <h2 className="text-lg font-bold text-[#542642]">
                        Member Payment Records
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Real membership information loaded from MongoDB.
                    </p>

                </div>

                {/* Search and Filter */}
                <div className="mb-5 flex flex-col gap-3 md:flex-row">

                    <input
                        type="text"
                        placeholder="Search name, email or member ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                    />

                    <select
                        value={paymentFilter}
                        onChange={(e) => setPaymentFilter(e.target.value)}
                        className="rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                    >
                        <option value="All">All Payments</option>
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                        <option value="Failed">Failed</option>
                        <option value="Refunded">Refunded</option>
                    </select>

                </div>

                {/* Membership Table */}
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1000px] text-left text-sm">

                        <thead>
                            <tr className="border-b bg-gray-50 text-gray-600">
                                <th className="p-4">Member</th>
                                <th className="p-4">Plan</th>
                                <th className="p-4">Plan Fee</th>
                                <th className="p-4">Payment</th>
                                <th className="p-4">Membership</th>
                                <th className="p-4">Expiry Date</th>
                                <th className="p-4">Details</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>
                                    <td
                                        colSpan="7"
                                        className="p-10 text-center text-gray-500"
                                    >
                                        Loading membership records...
                                    </td>
                                </tr>

                            ) : filteredMemberships.length > 0 ? (

                                filteredMemberships.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-b last:border-0 hover:bg-gray-50"
                                    >

                                        <td className="p-4">
                                            <p className="font-semibold text-gray-800">
                                                {item.name || "Not provided"}
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {item.memberCode || item.id}
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {item.email}
                                            </p>
                                        </td>

                                        <td className="p-4 font-medium">
                                            {item.plan || "Not selected"}
                                        </td>

                                        <td className="p-4 font-semibold">
                                            {formatPrice(item.amount)}
                                        </td>

                                        <td className="p-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStyle(item.paymentStatus)}`}
                                            >
                                                {item.paymentStatus}
                                            </span>
                                        </td>

                                        <td className="p-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${membershipStyle(item.membershipStatus)}`}
                                            >
                                                {item.membershipStatus}
                                            </span>
                                        </td>

                                        <td className="p-4 text-gray-600">
                                            {formatDate(item.expiryDate)}
                                        </td>

                                        <td className="p-4">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedMembership(item)
                                                }
                                                className="rounded-lg border border-[#542642] px-3 py-2 text-xs font-semibold text-[#542642] hover:bg-[#f8edf2]"
                                            >
                                                View Details
                                            </button>

                                        </td>

                                    </tr>
                                ))

                            ) : (

                                <tr>
                                    <td
                                        colSpan="7"
                                        className="p-10 text-center text-gray-500"
                                    >
                                        No membership records found.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

                <p className="mt-4 text-xs text-gray-400">
                    Showing {filteredMemberships.length} of {memberships.length} membership records.
                </p>

            </section>

            {/* Membership Details Modal */}
            {selectedMembership && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
                    onClick={() => setSelectedMembership(null)}
                >

                    <div
                        className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="mb-6 flex items-center justify-between">

                            <h2 className="text-xl font-bold text-[#542642]">
                                Membership Details
                            </h2>

                            <button
                                type="button"
                                onClick={() => setSelectedMembership(null)}
                                className="rounded-lg px-3 py-1 text-xl text-gray-500 hover:bg-gray-100"
                            >
                                ×
                            </button>

                        </div>

                        <div className="space-y-4">

                            {[
                                ["Member Name", selectedMembership.name],
                                ["Member ID", selectedMembership.memberCode || selectedMembership.id],
                                ["Email", selectedMembership.email],
                                ["Phone", selectedMembership.phone],
                                ["Membership Plan", selectedMembership.plan],
                                ["Plan Fee", formatPrice(selectedMembership.amount)],
                                ["Account Status", selectedMembership.accountStatus],
                                ["Payment Status", selectedMembership.paymentStatus],
                                ["Membership Status", selectedMembership.membershipStatus],
                                ["Start Date", formatDate(selectedMembership.startDate)],
                                ["Expiry Date", formatDate(selectedMembership.expiryDate)],
                                ["Registration Date", formatDate(selectedMembership.registrationDate)],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex flex-col gap-1 border-b border-gray-100 pb-3 sm:flex-row sm:justify-between"
                                >

                                    <span className="text-sm text-gray-500">
                                        {label}
                                    </span>

                                    <span className="break-all text-sm font-semibold text-[#542642] sm:text-right">
                                        {value || "Not available"}
                                    </span>

                                </div>
                            ))}

                        </div>

                        {/* Payment History */}
                        <div className="mt-6">

                            <h3 className="mb-3 font-bold text-[#542642]">
                                Payment History
                            </h3>

                            {selectedMembership.paymentHistory?.length > 0 ? (

                                <div className="space-y-3">

                                    {selectedMembership.paymentHistory.map((payment, index) => (
                                        <div
                                            key={payment.id || index}
                                            className="rounded-lg border p-4"
                                        >

                                            <div className="flex flex-wrap justify-between gap-2">

                                                <p className="font-semibold text-[#542642]">
                                                    {payment.plan}
                                                </p>

                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStyle(payment.status)}`}
                                                >
                                                    {payment.status}
                                                </span>

                                            </div>

                                            <p className="mt-2 text-sm text-gray-600">
                                                Amount: {formatPrice(payment.amount)}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Date: {formatDate(payment.date)}
                                            </p>

                                            {payment.invoiceNumber && (
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Invoice: {payment.invoiceNumber}
                                                </p>
                                            )}

                                        </div>
                                    ))}

                                </div>

                            ) : (

                                <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                                    No payment history available.
                                </p>

                            )}

                        </div>

                        <button
                            type="button"
                            onClick={() => setSelectedMembership(null)}
                            className="mt-6 w-full rounded-xl bg-[#542642] py-3 text-sm font-semibold text-white hover:bg-[#713653]"
                        >
                            Close Details
                        </button>

                    </div>

                </div>
            )}

            {/* Payment Gateway Notice */}
            <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm leading-6 text-yellow-800">

                <strong>Payment Gateway Notice:</strong>{" "}

                Payment verification and automatic membership activation are
                not available yet. Membership status will not be changed
                manually through this page. Only verified payments should
                activate a paid membership.

            </div>

        </div>
    );
}

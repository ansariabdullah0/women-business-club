
"use client";

import { useEffect, useState } from "react";

const initialForm = {
    code: "",
    description: "",
    discountType: "Percentage",
    discountValue: "",
    appliesTo: "Membership",
    eligiblePlans: [],
    minOrderAmount: "0",
    maxDiscount: "",
    usageLimit: "",
    perUserLimit: "1",
    startsAt: "",
    expiresAt: "",
};

const plans = ["Starter", "Growth", "Premium"];

const audienceOptions = [
    {
        value: "all",
        label: "All Members",
        description: "Distribute this coupon to all active members.",
    },
    {
        value: "new",
        label: "New Members",
        description: "Members who registered within the last 30 days.",
    },
    {
        value: "existing",
        label: "Existing Members",
        description: "Members who registered more than 30 days ago.",
    },
    {
        value: "selected",
        label: "Selected Members",
        description: "Choose specific members from the member list.",
    },
];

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

function getCouponStatus(coupon) {
    if (
        coupon.expiresAt &&
        new Date(coupon.expiresAt) <= new Date()
    ) {
        return "Expired";
    }

    if (
        coupon.startsAt &&
        new Date(coupon.startsAt) > new Date()
    ) {
        return "Scheduled";
    }

    return coupon.status;
}

function getAudienceLabel(distribution) {
    const audience = distribution?.audience || "all";

    if (audience === "new") {
        return "New Members (30 days)";
    }

    if (audience === "existing") {
        return "Existing Members";
    }

    if (audience === "selected") {
        const count = distribution?.memberCount ?? 0;
        return `Selected (${count})`;
    }

    return "All Members";
}

export default function AdminCouponsPage() {
    const [coupons, setCoupons] = useState([]);
    const [members, setMembers] = useState([]);

    const [form, setForm] = useState(initialForm);

    const [distributionAudience, setDistributionAudience] =
        useState("all");

    const [selectedMemberIds, setSelectedMemberIds] = useState([]);
    const [memberSearch, setMemberSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [updatingId, setUpdatingId] = useState("");

    // Load coupons and active members
    async function fetchCoupons() {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "/api/admin/coupons?includeMembers=1",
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

            setCoupons(data.coupons || []);
            setMembers(data.members || []);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchCoupons();
    }, []);

    function updateField(field, value) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    function togglePlan(plan) {
        setForm((previous) => ({
            ...previous,
            eligiblePlans: previous.eligiblePlans.includes(plan)
                ? previous.eligiblePlans.filter(
                    (item) => item !== plan
                )
                : [...previous.eligiblePlans, plan],
        }));
    }

    // Toggle one selected member
    function toggleMember(memberId) {
        setSelectedMemberIds((previous) =>
            previous.includes(memberId)
                ? previous.filter((id) => id !== memberId)
                : [...previous, memberId]
        );
    }

    // Search members by name or email
    const filteredMembers = members.filter((member) => {
        const search = memberSearch.trim().toLowerCase();

        if (!search) return true;

        return (
            member.fullName?.toLowerCase().includes(search) ||
            member.email?.toLowerCase().includes(search)
        );
    });

    const allVisibleSelected =
        filteredMembers.length > 0 &&
        filteredMembers.every((member) =>
            selectedMemberIds.includes(member.id)
        );

    // Select or clear all currently visible members
    function toggleVisibleMembers() {
        const visibleIds = filteredMembers.map(
            (member) => member.id
        );

        if (allVisibleSelected) {
            setSelectedMemberIds((previous) =>
                previous.filter(
                    (id) => !visibleIds.includes(id)
                )
            );
        } else {
            setSelectedMemberIds((previous) => [
                ...new Set([...previous, ...visibleIds]),
            ]);
        }
    }

    // Create and distribute coupon
    async function handleSubmit(event) {
        event.preventDefault();

        try {
            setSaving(true);
            setMessage("");
            setError("");

            if (!form.startsAt || !form.expiresAt) {
                throw new Error(
                    "Please select coupon start and expiry dates."
                );
            }

            if (
                distributionAudience === "selected" &&
                selectedMemberIds.length === 0
            ) {
                throw new Error(
                    "Please select at least one member for coupon distribution."
                );
            }

            const payload = {
                ...form,

                code: form.code.trim().toUpperCase(),

                discountValue: Number(form.discountValue),

                minOrderAmount: Number(
                    form.minOrderAmount || 0
                ),

                maxDiscount: form.maxDiscount,
                usageLimit: form.usageLimit,

                perUserLimit: Number(
                    form.perUserLimit || 1
                ),

                eligiblePlans: form.eligiblePlans,

                startsAt: new Date(
                    form.startsAt
                ).toISOString(),

                expiresAt: new Date(
                    form.expiresAt
                ).toISOString(),

                distribution: {
                    audience: distributionAudience,

                    memberIds:
                        distributionAudience === "selected"
                            ? selectedMemberIds
                            : [],
                },
            };

            const response = await fetch(
                "/api/admin/coupons",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to create coupon."
                );
            }

            setMessage(data.message);

            setForm(initialForm);
            setDistributionAudience("all");
            setSelectedMemberIds([]);
            setMemberSearch("");

            await fetchCoupons();

        } catch (error) {
            setError(
                error.message || "Unable to create coupon."
            );
        } finally {
            setSaving(false);
        }
    }

    // Activate / Deactivate coupon
    async function updateStatus(coupon, status) {
        try {
            setUpdatingId(coupon.id);
            setMessage("");
            setError("");

            const response = await fetch(
                "/api/admin/coupons",
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        id: coupon.id,
                        status,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to update coupon."
                );
            }

            setMessage(data.message);

            await fetchCoupons();

        } catch (error) {
            setError(error.message);
        } finally {
            setUpdatingId("");
        }
    }

    const activeCount = coupons.filter(
        (coupon) => getCouponStatus(coupon) === "Active"
    ).length;

    const expiredCount = coupons.filter(
        (coupon) => getCouponStatus(coupon) === "Expired"
    ).length;

    return (
        <div className="space-y-8">

            {/* Page Header */}
            <div>
                <p className="text-sm font-semibold text-[#a34f75]">
                    ADMINISTRATION
                </p>

                <h1 className="mt-1 text-3xl font-bold text-[#512d40]">
                    Manage Coupons
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Create and distribute promotional coupons for WBC members.
                </p>
            </div>

            {/* Summary */}
            <div className="grid gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-[#f0dfe7] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Coupons
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-[#542642]">
                        {coupons.length}
                    </h2>
                </div>

                <div className="rounded-xl border border-[#f0dfe7] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Active Coupons
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-green-600">
                        {activeCount}
                    </h2>
                </div>

                <div className="rounded-xl border border-[#f0dfe7] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Expired Coupons
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-red-600">
                        {expiredCount}
                    </h2>
                </div>

            </div>

            {/* Create Coupon Form */}
            <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">

                <h2 className="text-xl font-bold text-[#512d40]">
                    Create New Coupon
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Enter coupon details and choose which members can receive it.
                </p>

                {message && (
                    <div className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="mt-7 space-y-6"
                >

                    {/* Coupon Code */}
                    <div className="grid gap-5 md:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Coupon Code *
                            </label>

                            <input
                                type="text"
                                required
                                maxLength={30}
                                placeholder="e.g. WBC20"
                                value={form.code}
                                onChange={(e) =>
                                    updateField(
                                        "code",
                                        e.target.value.toUpperCase()
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#8b4565]"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Coupon Description
                            </label>

                            <input
                                type="text"
                                maxLength={200}
                                placeholder="Special discount for members"
                                value={form.description}
                                onChange={(e) =>
                                    updateField(
                                        "description",
                                        e.target.value
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-[#8b4565]"
                            />
                        </div>

                    </div>

                    {/* Discount Details */}
                    <div className="grid gap-5 md:grid-cols-3">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Discount Type *
                            </label>

                            <select
                                value={form.discountType}
                                onChange={(e) =>
                                    updateField(
                                        "discountType",
                                        e.target.value
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm"
                            >
                                <option value="Percentage">
                                    Percentage (%)
                                </option>

                                <option value="Fixed">
                                    Fixed Amount (₹)
                                </option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Discount Value *
                            </label>

                            <input
                                type="number"
                                required
                                min="1"
                                max={
                                    form.discountType === "Percentage"
                                        ? 100
                                        : 1000000
                                }
                                step="1"
                                placeholder={
                                    form.discountType === "Percentage"
                                        ? "20"
                                        : "500"
                                }
                                value={form.discountValue}
                                onChange={(e) =>
                                    updateField(
                                        "discountValue",
                                        e.target.value
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Applies To *
                            </label>

                            <select
                                value={form.appliesTo}
                                onChange={(e) =>
                                    updateField(
                                        "appliesTo",
                                        e.target.value
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm"
                            >
                                <option value="Membership">
                                    Membership
                                </option>

                                <option value="Event">
                                    Event
                                </option>

                                <option value="Both">
                                    Both
                                </option>
                            </select>
                        </div>

                    </div>

                    {/* Eligible Plans */}
                    {form.appliesTo !== "Event" && (
                        <div>
                            <label className="mb-3 block text-sm font-semibold text-gray-700">
                                Eligible Membership Plans
                            </label>

                            <div className="flex flex-wrap gap-5">
                                {plans.map((plan) => (
                                    <label
                                        key={plan}
                                        className="flex items-center gap-2 text-sm text-gray-600"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={form.eligiblePlans.includes(plan)}
                                            onChange={() => togglePlan(plan)}
                                            className="h-4 w-4 accent-[#8b4565]"
                                        />

                                        {plan}
                                    </label>
                                ))}
                            </div>

                            <p className="mt-2 text-xs text-gray-400">
                                Leave all unchecked to allow every membership plan.
                            </p>
                        </div>
                    )}

                    {/* Coupon Distribution */}
                    <div className="rounded-xl border border-[#ead7e0] bg-[#fdf9fb] p-5">

                        <h3 className="text-lg font-bold text-[#512d40]">
                            Coupon Distribution
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Choose which members should be allowed to receive this coupon.
                        </p>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">

                            {audienceOptions.map((option) => (
                                <label
                                    key={option.value}
                                    className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${distributionAudience === option.value
                                            ? "border-[#8b4565] bg-white ring-1 ring-[#8b4565]"
                                            : "border-gray-200 bg-white hover:border-[#c99aaf]"
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="couponAudience"
                                        value={option.value}
                                        checked={
                                            distributionAudience === option.value
                                        }
                                        onChange={() => {
                                            setDistributionAudience(
                                                option.value
                                            );
                                        }}
                                        className="mt-1 h-4 w-4 accent-[#8b4565]"
                                    />

                                    <span>
                                        <span className="block text-sm font-semibold text-[#512d40]">
                                            {option.label}
                                        </span>

                                        <span className="mt-1 block text-xs leading-5 text-gray-500">
                                            {option.description}
                                        </span>
                                    </span>
                                </label>
                            ))}

                        </div>

                        {/* Selected Members */}
                        {distributionAudience === "selected" && (
                            <div className="mt-5 rounded-xl border border-[#ead7e0] bg-white p-4">

                                <div className="flex flex-wrap items-center justify-between gap-3">

                                    <div>
                                        <h4 className="font-semibold text-[#512d40]">
                                            Select Members
                                        </h4>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {selectedMemberIds.length} member(s) selected
                                            {" "}out of {members.length} loaded active members.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={toggleVisibleMembers}
                                        disabled={filteredMembers.length === 0}
                                        className="rounded-lg border border-[#8b4565] px-3 py-2 text-xs font-semibold text-[#8b4565] disabled:opacity-40"
                                    >
                                        {allVisibleSelected
                                            ? "Clear Visible"
                                            : "Select Visible"}
                                    </button>

                                </div>

                                <input
                                    type="text"
                                    placeholder="Search by member name or email..."
                                    value={memberSearch}
                                    onChange={(e) =>
                                        setMemberSearch(e.target.value)
                                    }
                                    className="mt-4 w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#8b4565]"
                                />

                                <div className="mt-3 max-h-72 overflow-y-auto rounded-lg border border-gray-100">

                                    {filteredMembers.length > 0 ? (
                                        filteredMembers.map((member) => (
                                            <label
                                                key={member.id}
                                                className="flex cursor-pointer items-center justify-between gap-3 border-b p-3 last:border-0 hover:bg-[#fdf9fb]"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">

                                                    <input
                                                        type="checkbox"
                                                        checked={selectedMemberIds.includes(
                                                            member.id
                                                        )}
                                                        onChange={() =>
                                                            toggleMember(member.id)
                                                        }
                                                        className="h-4 w-4 accent-[#8b4565]"
                                                    />

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold text-gray-700">
                                                            {member.fullName}
                                                        </p>

                                                        <p className="truncate text-xs text-gray-500">
                                                            {member.email || "No email available"}
                                                        </p>
                                                    </div>

                                                </div>

                                                <span className="shrink-0 text-xs text-gray-400">
                                                    {formatDate(member.createdAt)}
                                                </span>

                                            </label>
                                        ))
                                    ) : (
                                        <p className="p-6 text-center text-sm text-gray-500">
                                            No matching active members found.
                                        </p>
                                    )}

                                </div>

                                <p className="mt-3 text-xs leading-5 text-gray-400">
                                    Only active member accounts are shown. Search and select the members who should receive this coupon.
                                </p>

                            </div>
                        )}

                    </div>

                    {/* Additional Rules */}
                    <div className="grid gap-5 md:grid-cols-3">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Minimum Order Amount (₹)
                            </label>

                            <input
                                type="number"
                                min="0"
                                value={form.minOrderAmount}
                                onChange={(e) =>
                                    updateField(
                                        "minOrderAmount",
                                        e.target.value
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Maximum Discount (₹)
                            </label>

                            <input
                                type="number"
                                min="1"
                                disabled={form.discountType !== "Percentage"}
                                placeholder="Optional"
                                value={form.maxDiscount}
                                onChange={(e) =>
                                    updateField(
                                        "maxDiscount",
                                        e.target.value
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm disabled:bg-gray-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Total Usage Limit
                            </label>

                            <input
                                type="number"
                                min="1"
                                placeholder="Unlimited"
                                value={form.usageLimit}
                                onChange={(e) =>
                                    updateField(
                                        "usageLimit",
                                        e.target.value
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm"
                            />
                        </div>

                    </div>

                    {/* Usage Limit Per Member */}
                    <div className="max-w-md">
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Usage Limit Per Member *
                        </label>

                        <input
                            type="number"
                            required
                            min="1"
                            max="100"
                            value={form.perUserLimit}
                            onChange={(e) =>
                                updateField(
                                    "perUserLimit",
                                    e.target.value
                                )
                            }
                            className="w-full rounded-xl border px-4 py-3 text-sm"
                        />
                    </div>

                    {/* Validity */}
                    <div className="grid gap-5 md:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Start Date & Time *
                            </label>

                            <input
                                type="datetime-local"
                                required
                                value={form.startsAt}
                                onChange={(e) =>
                                    updateField(
                                        "startsAt",
                                        e.target.value
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Expiry Date & Time *
                            </label>

                            <input
                                type="datetime-local"
                                required
                                min={form.startsAt || undefined}
                                value={form.expiresAt}
                                onChange={(e) =>
                                    updateField(
                                        "expiresAt",
                                        e.target.value
                                    )
                                }
                                className="w-full rounded-xl border px-4 py-3 text-sm"
                            />
                        </div>

                    </div>

                    {/* Submit */}
                    <div>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-[#8b4565] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#713650] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving
                                ? "Creating Coupon..."
                                : "Create & Distribute Coupon"}
                        </button>
                    </div>

                </form>
            </section>

            {/* Coupon Records */}
            <section className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">

                <div className="flex flex-wrap items-center justify-between gap-3">

                    <div>
                        <h2 className="text-xl font-bold text-[#512d40]">
                            All Coupons
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            View coupons, their distribution and status.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchCoupons}
                        disabled={loading}
                        className="rounded-lg border px-4 py-2 text-sm font-semibold text-[#8b4565] disabled:opacity-50"
                    >
                        Refresh
                    </button>

                </div>

                {loading ? (
                    <p className="py-10 text-center text-sm text-gray-500">
                        Loading coupons...
                    </p>
                ) : coupons.length > 0 ? (
                    <div className="mt-6 overflow-x-auto">

                        <table className="w-full min-w-[1050px] text-left text-sm">

                            <thead>
                                <tr className="border-b bg-gray-50 text-gray-600">
                                    <th className="p-4">Coupon</th>
                                    <th className="p-4">Discount</th>
                                    <th className="p-4">Applies To</th>
                                    <th className="p-4">Distribution</th>
                                    <th className="p-4">Validity</th>
                                    <th className="p-4">Usage</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {coupons.map((coupon) => {
                                    const displayStatus =
                                        getCouponStatus(coupon);

                                    return (
                                        <tr
                                            key={coupon.id}
                                            className="border-b last:border-0"
                                        >

                                            <td className="p-4">
                                                <p className="font-bold text-[#512d40]">
                                                    {coupon.code}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {coupon.description || "No description"}
                                                </p>
                                            </td>

                                            <td className="p-4 font-semibold text-gray-700">
                                                {coupon.discountType === "Percentage"
                                                    ? `${coupon.discountValue}%`
                                                    : `₹${Number(
                                                        coupon.discountValue
                                                    ).toLocaleString("en-IN")}`}
                                            </td>

                                            <td className="p-4 text-gray-600">
                                                {coupon.appliesTo}
                                            </td>

                                            <td className="p-4 text-gray-600">
                                                <p className="font-semibold text-[#512d40]">
                                                    {getAudienceLabel(
                                                        coupon.distribution
                                                    )}
                                                </p>

                                                {coupon.distribution?.memberCount != null && (
                                                    <p className="mt-1 text-xs text-gray-400">
                                                        {coupon.distribution.memberCount} member(s)
                                                    </p>
                                                )}
                                            </td>

                                            <td className="p-4 text-xs text-gray-600">
                                                <p>
                                                    From: {formatDate(coupon.startsAt)}
                                                </p>

                                                <p className="mt-1">
                                                    Until: {formatDate(coupon.expiresAt)}
                                                </p>
                                            </td>

                                            <td className="p-4 text-gray-600">
                                                {coupon.usageCount || 0}
                                                {" / "}
                                                {coupon.usageLimit ?? "Unlimited"}
                                            </td>

                                            <td className="p-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${displayStatus === "Active"
                                                            ? "bg-green-50 text-green-700"
                                                            : displayStatus === "Expired"
                                                                ? "bg-red-50 text-red-700"
                                                                : displayStatus === "Scheduled"
                                                                    ? "bg-blue-50 text-blue-700"
                                                                    : "bg-gray-100 text-gray-600"
                                                        }`}
                                                >
                                                    {displayStatus}
                                                </span>
                                            </td>

                                            <td className="p-4">
                                                <button
                                                    type="button"
                                                    disabled={
                                                        updatingId === coupon.id ||
                                                        displayStatus === "Expired" ||
                                                        displayStatus === "Scheduled"
                                                    }
                                                    onClick={() =>
                                                        updateStatus(
                                                            coupon,
                                                            coupon.status === "Active"
                                                                ? "Inactive"
                                                                : "Active"
                                                        )
                                                    }
                                                    className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${coupon.status === "Active"
                                                            ? "border border-red-200 text-red-600"
                                                            : "bg-green-600 text-white"
                                                        }`}
                                                >
                                                    {updatingId === coupon.id
                                                        ? "Updating..."
                                                        : coupon.status === "Active"
                                                            ? "Deactivate"
                                                            : "Activate"}
                                                </button>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>
                    </div>
                ) : (
                    <div className="mt-6 rounded-xl bg-gray-50 px-5 py-10 text-center">

                        <h3 className="font-semibold text-gray-700">
                            No Coupons Created
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Your created coupons will appear here.
                        </p>

                    </div>
                )}

                <p className="mt-5 text-xs leading-5 text-gray-400">
                    Coupon distribution is saved when a coupon is created.
                    Payment eligibility and member dashboard display are connected separately.
                </p>

            </section>

        </div>
    );
}

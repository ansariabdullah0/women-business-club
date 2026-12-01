
"use client";

import { useCallback, useEffect, useState } from "react";

function formatDate(dateValue) {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

export default function ManageMembersPage() {
    const [members, setMembers] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [selectedMember, setSelectedMember] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [updatingId, setUpdatingId] = useState("");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    // Load real members from MongoDB
    const loadMembers = useCallback(async () => {
        try {
            setLoadError("");

            const response = await fetch("/api/admin/members", {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load members."
                );
            }

            setMembers(
                Array.isArray(data.members) ? data.members : []
            );

        } catch (error) {
            console.error("Admin members loading error:", error);

            setLoadError(
                error.message || "Unable to load members."
            );

        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMembers();
    }, [loadMembers]);

    // Display feedback messages
    const showMessage = (text, type = "success") => {
        setMessage(text);
        setMessageType(type);
    };

    // Update member account status in MongoDB
    const updateStatus = async (memberId, newStatus) => {
        const member = members.find(
            (item) => item.id === memberId
        );

        if (!member) return;

        if (newStatus === "Suspended") {
            const confirmed = window.confirm(
                `Are you sure you want to suspend ${member.name}?`
            );

            if (!confirmed) return;
        }

        if (
            newStatus === "Active" &&
            member.status === "Suspended"
        ) {
            const confirmed = window.confirm(
                `Are you sure you want to reactivate ${member.name}?`
            );

            if (!confirmed) return;
        }

        setUpdatingId(memberId);
        setMessage("");

        try {
            const response = await fetch("/api/admin/members", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    memberId,
                    status: newStatus,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to update member status."
                );
            }

            const updatedMember = data.member;

            setMembers((previousMembers) =>
                previousMembers.map((item) =>
                    item.id === memberId
                        ? updatedMember
                        : item
                )
            );

            setSelectedMember((previous) =>
                previous?.id === memberId
                    ? updatedMember
                    : previous
            );

            showMessage(data.message || "Member status updated successfully.");

        } catch (error) {
            console.error("Member status update error:", error);

            showMessage(
                error.message || "Unable to update member status.",
                "error"
            );

        } finally {
            setUpdatingId("");
        }
    };

    // Search and filter members
    const filteredMembers = members.filter((member) => {
        const searchText = search.toLowerCase();

        const matchesSearch = [
            member.name,
            member.email,
            member.business,
            member.id,
            member.phone,
            member.city,
        ].some((value) =>
            String(value || "").toLowerCase().includes(searchText)
        );

        const matchesStatus =
            statusFilter === "All" ||
            member.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Summary counts
    const activeCount = members.filter(
        (member) => member.status === "Active"
    ).length;

    const pendingCount = members.filter(
        (member) => member.status === "Pending"
    ).length;

    const suspendedCount = members.filter(
        (member) => member.status === "Suspended"
    ).length;

    // Status badge styling
    const statusStyle = {
        Active: "bg-green-50 text-green-700",
        Pending: "bg-amber-50 text-amber-700",
        Suspended: "bg-red-50 text-red-700",
    };

    return (
        <div className="mx-auto max-w-7xl">

            {/* Heading */}
            <div className="mb-8">
                <p className="mb-2 text-sm font-medium text-[#a34f75]">
                    Administration / Members
                </p>

                <h1 className="text-2xl font-bold text-[#512d40] sm:text-3xl">
                    Manage Members
                </h1>

                <p className="mt-2 text-sm text-[#8b7180]">
                    View registered members and manage their account status.
                </p>
            </div>

            {/* Success / Error Message */}
            {message && (
                <div
                    role="status"
                    className={`mb-6 rounded-xl border px-5 py-3 text-sm font-medium ${messageType === "error"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-green-200 bg-green-50 text-green-700"
                        }`}
                >
                    {message}
                </div>
            )}

            {/* Load Error */}
            {loadError && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                    {loadError}

                    <button
                        type="button"
                        onClick={loadMembers}
                        className="ml-2 font-semibold underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Summary Cards */}
            <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-2xl border border-[#f0dfe7] bg-white p-5 shadow-sm">
                    <p className="text-sm text-[#8b7180]">
                        Total Members
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-[#512d40]">
                        {members.length}
                    </h2>
                </div>

                <div className="rounded-2xl border border-[#f0dfe7] bg-white p-5 shadow-sm">
                    <p className="text-sm text-[#8b7180]">
                        Active Accounts
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-green-700">
                        {activeCount}
                    </h2>
                </div>

                <div className="rounded-2xl border border-[#f0dfe7] bg-white p-5 shadow-sm">
                    <p className="text-sm text-[#8b7180]">
                        Pending Approval
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-amber-600">
                        {pendingCount}
                    </h2>
                </div>

                <div className="rounded-2xl border border-[#f0dfe7] bg-white p-5 shadow-sm">
                    <p className="text-sm text-[#8b7180]">
                        Suspended Accounts
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-red-600">
                        {suspendedCount}
                    </h2>
                </div>

            </div>

            {/* Search and Filter */}
            <div className="mb-6 rounded-2xl border border-[#f0dfe7] bg-white p-5 shadow-sm">

                <div className="grid gap-4 md:grid-cols-2">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#654354]">
                            Search Members
                        </label>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name, email, business or ID..."
                            className="w-full rounded-xl border border-[#eadde4] px-4 py-3 text-sm outline-none focus:border-[#a34f75]"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#654354]">
                            Filter by Status
                        </label>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full rounded-xl border border-[#eadde4] bg-white px-4 py-3 text-sm outline-none focus:border-[#a34f75]"
                        >
                            <option value="All">All Members</option>
                            <option value="Active">Active</option>
                            <option value="Pending">Pending</option>
                            <option value="Suspended">Suspended</option>
                        </select>
                    </div>

                </div>

            </div>

            {/* Members Table */}
            <div className="overflow-hidden rounded-2xl border border-[#f0dfe7] bg-white shadow-sm">

                <div className="border-b border-[#f0dfe7] p-5">
                    <h2 className="font-bold text-[#512d40]">
                        Registered Members
                    </h2>

                    <p className="mt-1 text-xs text-[#a58b98]">
                        Showing {filteredMembers.length} of {members.length} members
                    </p>
                </div>

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1050px] text-left text-sm">

                        <thead className="bg-[#fff8fb] text-xs uppercase tracking-wide text-[#8b7180]">
                            <tr>
                                <th className="px-5 py-4">Member</th>
                                <th className="px-5 py-4">Business</th>
                                <th className="px-5 py-4">Plan</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Member ID</th>
                                <th className="px-5 py-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#f5eaf0]">

                            {loading ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="px-5 py-12 text-center text-sm text-[#987b89]"
                                    >
                                        Loading registered members...
                                    </td>
                                </tr>
                            ) : filteredMembers.length > 0 ? (

                                filteredMembers.map((member) => (
                                    <tr
                                        key={member.id}
                                        className="transition hover:bg-[#fffafc]"
                                    >

                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-[#512d40]">
                                                {member.name || "Not provided"}
                                            </p>

                                            <p className="mt-1 text-xs text-[#987b89]">
                                                {member.email || "Not provided"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-[#654354]">
                                            <p>{member.business || "Not provided"}</p>

                                            <p className="mt-1 text-xs text-[#987b89]">
                                                {member.city || "City not provided"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-[#654354]">
                                            {member.plan || "Not selected"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[member.status] ||
                                                    "bg-gray-100 text-gray-600"
                                                    }`}
                                            >
                                                {member.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 font-medium text-[#8b4565]">
                                            {member.memberCode || member.id}
                                        </td>

                                        {/* Actions */}
                                        <td className="px-5 py-4">

                                            <div className="flex items-center gap-2">

                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedMember(member)}
                                                    className="rounded-lg border border-[#eadde4] px-3 py-2 text-xs font-semibold text-[#654354] transition hover:bg-[#f8edf2]"
                                                >
                                                    View
                                                </button>

                                                {member.status === "Pending" && (
                                                    <button
                                                        type="button"
                                                        disabled={Boolean(updatingId)}
                                                        onClick={() =>
                                                            updateStatus(member.id, "Active")
                                                        }
                                                        className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        {updatingId === member.id
                                                            ? "Updating..."
                                                            : "Approve"}
                                                    </button>
                                                )}

                                                {member.status === "Active" && (
                                                    <button
                                                        type="button"
                                                        disabled={Boolean(updatingId)}
                                                        onClick={() =>
                                                            updateStatus(member.id, "Suspended")
                                                        }
                                                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                                                    >
                                                        {updatingId === member.id
                                                            ? "Updating..."
                                                            : "Suspend"}
                                                    </button>
                                                )}

                                                {member.status === "Suspended" && (
                                                    <button
                                                        type="button"
                                                        disabled={Boolean(updatingId)}
                                                        onClick={() =>
                                                            updateStatus(member.id, "Active")
                                                        }
                                                        className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
                                                    >
                                                        {updatingId === member.id
                                                            ? "Updating..."
                                                            : "Reactivate"}
                                                    </button>
                                                )}

                                            </div>

                                        </td>

                                    </tr>
                                ))

                            ) : (

                                <tr>
                                    <td
                                        colSpan="6"
                                        className="px-5 py-12 text-center text-sm text-[#987b89]"
                                    >
                                        No members found.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Member Details Modal */}
            {selectedMember && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
                    onClick={() => setSelectedMember(null)}
                >

                    <div
                        className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="mb-6 flex items-center justify-between">

                            <h2 className="text-xl font-bold text-[#512d40]">
                                Member Details
                            </h2>

                            <button
                                type="button"
                                onClick={() => setSelectedMember(null)}
                                className="rounded-lg px-3 py-1 text-xl text-[#8b7180] hover:bg-[#f8edf2]"
                                aria-label="Close member details"
                            >
                                ×
                            </button>

                        </div>

                        <div className="max-h-[65vh] space-y-4 overflow-y-auto">

                            {[
                                ["Member ID", selectedMember.memberCode || selectedMember.id],
                                ["Full Name", selectedMember.name],
                                ["Email", selectedMember.email],
                                ["Phone", selectedMember.phone],
                                ["Business Name", selectedMember.business],
                                ["Business Category", selectedMember.category],
                                ["Membership Plan", selectedMember.plan],
                                ["City", selectedMember.city],
                                ["Address", selectedMember.address],
                                ["Website", selectedMember.website],
                                ["Instagram", selectedMember.instagram],
                                ["Registered On", formatDate(selectedMember.createdAt)],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex flex-col gap-1 border-b border-[#f1e3df] pb-3 sm:flex-row sm:justify-between"
                                >

                                    <span className="text-sm text-[#987b89]">
                                        {label}
                                    </span>

                                    <span className="break-all text-sm font-semibold text-[#512d40] sm:max-w-[60%] sm:text-right">
                                        {value || "Not provided"}
                                    </span>

                                </div>
                            ))}

                            <div className="border-b border-[#f1e3df] pb-3">
                                <p className="text-sm text-[#987b89]">
                                    Business Description
                                </p>

                                <p className="mt-2 whitespace-pre-wrap text-sm text-[#512d40]">
                                    {selectedMember.description || "Not provided"}
                                </p>
                            </div>

                            <div className="flex flex-col gap-1 border-b border-[#f1e3df] pb-3 sm:flex-row sm:justify-between">
                                <span className="text-sm text-[#987b89]">
                                    Account Status
                                </span>

                                <span
                                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[selectedMember.status]
                                        }`}
                                >
                                    {selectedMember.status}
                                </span>
                            </div>

                            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                                <span className="text-sm text-[#987b89]">
                                    Membership / Payment Status
                                </span>

                                <span className="text-sm font-semibold text-[#512d40] sm:text-right">
                                    {selectedMember.membershipStatus || "Pending Payment"}
                                </span>
                            </div>

                        </div>

                        <button
                            type="button"
                            onClick={() => setSelectedMember(null)}
                            className="mt-6 w-full rounded-xl bg-[#512d40] py-3 text-sm font-semibold text-white transition hover:bg-[#713d58]"
                        >
                            Close Details
                        </button>

                    </div>
                </div>
            )}

            {/* Important Information */}
            <div className="mt-6 rounded-xl border border-[#eadde4] bg-white p-4">
                <p className="text-sm leading-6 text-[#8b7180]">
                    <strong className="text-[#654354]">
                        Important:
                    </strong>{" "}
                    Approving a member account does not activate paid membership.
                    Membership status remains dependent on verified payment.
                </p>
            </div>

        </div>
    );
}

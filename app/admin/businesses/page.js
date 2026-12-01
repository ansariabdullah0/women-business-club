
"use client";

import { useEffect, useState } from "react";

// Admin-only business image component
function AdminBusinessImage({
    imageId,
    alt,
    initials = "WB",
    className = "",
}) {
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [imageId]);

    const normalizedImageId =
        typeof imageId === "string" ? imageId.trim() : "";

    const imageUrl = normalizedImageId
        ? `/api/admin/businesses/images?id=${encodeURIComponent(normalizedImageId)}`
        : "";

    return (
        <div
            className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-[#f3e6eb] font-bold text-[#542642] ${className}`}
        >
            {(!imageUrl || imageFailed) && (
                <span>{initials || "WB"}</span>
            )}

            {imageUrl && !imageFailed && (
                <img
                    src={imageUrl}
                    alt={alt || "Business photo"}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={() => setImageFailed(true)}
                />
            )}
        </div>
    );
}

export default function AdminBusinessesPage() {
    const [businesses, setBusinesses] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [selectedBusiness, setSelectedBusiness] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Get initials from business name
    const getInitials = (name) => {
        return (name || "Women Business")
            .split(" ")
            .filter(Boolean)
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
    };

    // Get gallery image IDs
    const getGalleryImages = (business) => {
        if (!Array.isArray(business?.galleryImageIds)) {
            return [];
        }

        return business.galleryImageIds.filter(
            (id) => typeof id === "string" && id.trim() !== ""
        );
    };

    // Fetch businesses from MongoDB
    const fetchBusinesses = async () => {
        try {
            setLoading(true);
            setMessage("");

            const response = await fetch("/api/admin/businesses", {
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to fetch businesses.");
            }

            setBusinesses(data.businesses || []);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBusinesses();
    }, []);

    // Update business verification status
    const updateStatus = async (id, status) => {
        try {
            setSaving(true);
            setMessage("");

            const response = await fetch("/api/admin/businesses", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    memberId: id,
                    status,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to update status.");
            }

            setBusinesses((previous) =>
                previous.map((business) =>
                    business.id === id
                        ? {
                            ...business,
                            verificationStatus: status,
                            isFeatured:
                                status === "Verified"
                                    ? business.isFeatured
                                    : false,
                        }
                        : business
                )
            );

            setSelectedBusiness((previous) =>
                previous?.id === id
                    ? {
                        ...previous,
                        verificationStatus: status,
                        isFeatured:
                            status === "Verified"
                                ? previous.isFeatured
                                : false,
                    }
                    : previous
            );

            setMessage(data.message);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    };

    // Feature or remove a Featured Business
    const updateFeatured = async (id, action) => {
        try {
            setSaving(true);
            setMessage("");

            const response = await fetch("/api/admin/businesses", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    memberId: id,
                    action,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to update featured business."
                );
            }

            if (action === "feature") {
                setBusinesses((previous) =>
                    previous.map((business) => ({
                        ...business,
                        isFeatured: business.id === id,
                    }))
                );

                setSelectedBusiness((previous) => {
                    if (!previous) return null;

                    return {
                        ...previous,
                        isFeatured: previous.id === id,
                    };
                });
            } else {
                setBusinesses((previous) =>
                    previous.map((business) =>
                        business.id === id
                            ? { ...business, isFeatured: false }
                            : business
                    )
                );

                setSelectedBusiness((previous) =>
                    previous?.id === id
                        ? { ...previous, isFeatured: false }
                        : previous
                );
            }

            setMessage(data.message);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    };

    // Search and filter
    const filteredBusinesses = businesses.filter((business) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            (business.businessName || "").toLowerCase().includes(searchText) ||
            (business.ownerName || "").toLowerCase().includes(searchText) ||
            (business.category || "").toLowerCase().includes(searchText) ||
            (business.city || "").toLowerCase().includes(searchText) ||
            (business.email || "").toLowerCase().includes(searchText);

        const matchesFilter =
            filter === "All" || business.verificationStatus === filter;

        return matchesSearch && matchesFilter;
    });

    // Summary counts
    const verifiedCount = businesses.filter(
        (business) => business.verificationStatus === "Verified"
    ).length;

    const pendingCount = businesses.filter(
        (business) => business.verificationStatus === "Pending"
    ).length;

    const rejectedCount = businesses.filter(
        (business) => business.verificationStatus === "Rejected"
    ).length;

    const featuredCount = businesses.filter(
        (business) => business.isFeatured
    ).length;

    // Status colors
    const statusStyle = (status) => {
        if (status === "Verified") {
            return "bg-green-100 text-green-700";
        }

        if (status === "Pending") {
            return "bg-yellow-100 text-yellow-700";
        }

        return "bg-red-100 text-red-700";
    };

    // Format products and services for display
    const formatDetails = (value) => {
        if (Array.isArray(value)) {
            return value.filter(Boolean).join("\n");
        }

        return typeof value === "string" ? value.trim() : "";
    };

    // Check whether membership is eligible for featuring
    const canBeFeatured = (business) =>
        business.verificationStatus === "Verified" &&
        business.accountStatus === "active" &&
        business.membershipStatus === "active" &&
        business.paymentStatus === "paid";

    return (
        <div className="space-y-8">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-[#542642]">
                    Business Listings
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Review and manage businesses listed in the club directory.
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Total Businesses</p>
                    <h2 className="mt-2 text-2xl font-bold text-[#542642]">
                        {businesses.length}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Verified</p>
                    <h2 className="mt-2 text-2xl font-bold text-green-600">
                        {verifiedCount}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Pending Review</p>
                    <h2 className="mt-2 text-2xl font-bold text-yellow-600">
                        {pendingCount}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Featured This Month</p>
                    <h2 className="mt-2 text-2xl font-bold text-[#a34f75]">
                        {featuredCount}
                    </h2>
                </div>

            </div>

            {/* Business Records */}
            <section className="rounded-xl border bg-white p-5 shadow-sm">

                <div className="mb-5">
                    <h2 className="text-lg font-bold text-[#542642]">
                        All Business Listings
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Review business information, verification and featured status.
                    </p>
                </div>

                {message && (
                    <div className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                        {message}
                    </div>
                )}

                {/* Search and Filter */}
                <div className="mb-5 flex flex-col gap-3 md:flex-row">

                    <input
                        type="text"
                        placeholder="Search business, owner, category or city..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-[#542642]"
                    />

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="rounded-lg border px-4 py-3 text-sm outline-none"
                    >
                        <option value="All">All Businesses</option>
                        <option value="Verified">Verified</option>
                        <option value="Pending">Pending</option>
                        <option value="Rejected">Rejected</option>
                    </select>

                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">

                        <thead>
                            <tr className="border-b bg-gray-50 text-gray-600">
                                <th className="p-4">Business</th>
                                <th className="p-4">Owner</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">City</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">
                                        Loading businesses...
                                    </td>
                                </tr>
                            ) : filteredBusinesses.length > 0 ? (
                                filteredBusinesses.map((business) => (
                                    <tr key={business.id} className="border-b last:border-0">

                                        <td className="p-4">
                                            <div className="flex items-center gap-3">

                                                <AdminBusinessImage
                                                    imageId={business.profilePhotoId}
                                                    alt={`${business.businessName} profile photo`}
                                                    initials={getInitials(business.businessName)}
                                                    className="h-11 w-11 rounded-full text-xs"
                                                />

                                                <div className="min-w-0">
                                                    <p className="font-semibold text-gray-800">
                                                        {business.businessName}
                                                    </p>

                                                    {business.isFeatured && (
                                                        <span className="mt-1 inline-block rounded-full bg-[#f8edf2] px-2 py-1 text-xs font-semibold text-[#8b4565]">
                                                            Featured This Month
                                                        </span>
                                                    )}

                                                    <p className="text-xs text-gray-500">
                                                        {business.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="p-4">
                                            {business.ownerName}
                                        </td>

                                        <td className="p-4">
                                            {business.category}
                                        </td>

                                        <td className="p-4">
                                            {business.city}
                                        </td>

                                        <td className="p-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(business.verificationStatus)}`}>
                                                {business.verificationStatus}
                                            </span>
                                        </td>

                                        <td className="p-4">
                                            <button
                                                onClick={() => setSelectedBusiness(business)}
                                                className="rounded-lg border border-[#542642] px-4 py-2 text-xs font-semibold text-[#542642] hover:bg-[#542642] hover:text-white"
                                            >
                                                View Details
                                            </button>
                                        </td>

                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">
                                        No businesses found.
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>
                </div>

            </section>

            {/* Business Details Modal */}
            {selectedBusiness && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

                    <div className="my-auto w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-[#542642]">
                                Business Details
                            </h2>

                            <button
                                onClick={() => setSelectedBusiness(null)}
                                className="text-2xl text-gray-500 hover:text-gray-800"
                                aria-label="Close details"
                            >
                                ×
                            </button>
                        </div>

                        <div className="max-h-[65vh] space-y-5 overflow-y-auto pr-2">

                            {/* Business Photos */}
                            <section className="rounded-xl border border-[#f1e3df] bg-[#fffaf7] p-4">

                                <h3 className="mb-4 font-bold text-[#542642]">
                                    Business Photos
                                </h3>

                                {/* Profile Photo */}
                                <div className="mb-5">
                                    <p className="mb-3 text-xs font-semibold text-gray-500">
                                        PROFILE PHOTO
                                    </p>

                                    <AdminBusinessImage
                                        imageId={selectedBusiness.profilePhotoId}
                                        alt={`${selectedBusiness.businessName} profile photo`}
                                        initials={getInitials(selectedBusiness.businessName)}
                                        className="h-32 w-32 rounded-xl border border-[#e9cbd9] text-2xl"
                                    />
                                </div>

                                {/* Gallery Images */}
                                <div>
                                    <div className="mb-3 flex items-center justify-between">
                                        <p className="text-xs font-semibold text-gray-500">
                                            BUSINESS GALLERY
                                        </p>

                                        <span className="text-xs text-gray-500">
                                            {getGalleryImages(selectedBusiness).length} photos
                                        </span>
                                    </div>

                                    {getGalleryImages(selectedBusiness).length > 0 ? (
                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                            {getGalleryImages(selectedBusiness).map(
                                                (imageId, index) => (
                                                    <AdminBusinessImage
                                                        key={`${imageId}-${index}`}
                                                        imageId={imageId}
                                                        alt={`${selectedBusiness.businessName} gallery photo ${index + 1}`}
                                                        initials="WBC"
                                                        className="aspect-square w-full rounded-lg border border-[#e9cbd9] text-xs"
                                                    />
                                                )
                                            )}
                                        </div>
                                    ) : (
                                        <p className="rounded-lg bg-white p-4 text-sm text-gray-500">
                                            No gallery photos uploaded.
                                        </p>
                                    )}
                                </div>

                            </section>

                            {/* Basic Details */}
                            <div>
                                <p className="text-xs text-gray-500">Business Name</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.businessName}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">Owner Name</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.ownerName}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">Email</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.email || "Not provided"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">Mobile</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.phone || "Not provided"}
                                </p>
                            </div>

                            {/* Business Category */}
                            <div>
                                <p className="text-xs text-gray-500">Category</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.category || "Not provided"}
                                    {selectedBusiness.otherCategory
                                        ? ` - ${selectedBusiness.otherCategory}`
                                        : ""}
                                </p>
                            </div>

                            {/* Business Description */}
                            <div>
                                <p className="text-xs text-gray-500">Business Description</p>
                                <p className="whitespace-pre-line font-semibold text-gray-800">
                                    {selectedBusiness.about ||
                                        selectedBusiness.description ||
                                        "Not provided"}
                                </p>
                            </div>

                            {/* Products */}
                            <div>
                                <p className="text-xs text-gray-500">Products</p>
                                <p className="whitespace-pre-line font-semibold text-gray-800">
                                    {formatDetails(selectedBusiness.products) || "Not provided"}
                                </p>
                            </div>

                            {/* Services */}
                            <div>
                                <p className="text-xs text-gray-500">Services</p>
                                <p className="whitespace-pre-line font-semibold text-gray-800">
                                    {formatDetails(selectedBusiness.services) || "Not provided"}
                                </p>
                            </div>

                            {/* Price Range */}
                            <div>
                                <p className="text-xs text-gray-500">Price Range</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.priceRange || "Not provided"}
                                </p>
                            </div>

                            {/* Address */}
                            <div>
                                <p className="text-xs text-gray-500">Business Address</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.address || "Not provided"}
                                </p>

                                <p className="text-sm text-gray-600">
                                    {[
                                        selectedBusiness.city,
                                        selectedBusiness.state,
                                        selectedBusiness.pincode
                                    ].filter(Boolean).join(", ") || "Location not provided"}
                                </p>
                            </div>

                            {/* Website */}
                            <div>
                                <p className="text-xs text-gray-500">Website</p>

                                {selectedBusiness.website ? (
                                    <a
                                        href={
                                            /^https?:\/\//i.test(selectedBusiness.website)
                                                ? selectedBusiness.website
                                                : `https://${selectedBusiness.website}`
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="break-all font-semibold text-blue-600 hover:underline"
                                    >
                                        {selectedBusiness.website}
                                    </a>
                                ) : (
                                    <p className="font-semibold text-gray-800">
                                        Not provided
                                    </p>
                                )}
                            </div>

                            {/* Social Media */}
                            {[
                                ["Instagram", selectedBusiness.instagram],
                                ["LinkedIn", selectedBusiness.linkedin],
                                ["Facebook", selectedBusiness.facebook],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <p className="text-xs text-gray-500">{label}</p>
                                    <p className="break-all font-semibold text-gray-800">
                                        {value || "Not provided"}
                                    </p>
                                </div>
                            ))}

                            <div>
                                <p className="text-xs text-gray-500">WhatsApp</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.whatsapp || "Not provided"}
                                </p>
                            </div>

                            {/* Verification */}
                            <div>
                                <p className="text-xs text-gray-500">Business Verification</p>

                                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(selectedBusiness.verificationStatus)}`}>
                                    {selectedBusiness.verificationStatus}
                                </span>
                            </div>

                            {/* Featured */}
                            <div>
                                <p className="text-xs text-gray-500">Featured Business</p>

                                <p className={`mt-1 font-semibold ${selectedBusiness.isFeatured
                                    ? "text-[#8b4565]"
                                    : "text-gray-600"
                                    }`}>
                                    {selectedBusiness.isFeatured
                                        ? "Featured This Month"
                                        : "Not Featured"}
                                </p>
                            </div>

                            {/* Account and Membership */}
                            <div>
                                <p className="text-xs text-gray-500">Member Account Status</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.accountStatus || "Not available"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">Membership Status</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.membershipStatus || "Not available"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">Payment Status</p>
                                <p className="font-semibold text-gray-800">
                                    {selectedBusiness.paymentStatus || "Not available"}
                                </p>
                            </div>

                        </div>

                        {/* Actions */}
                        <div className="mt-7 flex flex-wrap gap-3">

                            {selectedBusiness.verificationStatus !== "Verified" && (
                                <button
                                    disabled={saving}
                                    onClick={() => updateStatus(selectedBusiness.id, "Verified")}
                                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    Approve & Verify
                                </button>
                            )}

                            {selectedBusiness.verificationStatus !== "Rejected" && (
                                <button
                                    disabled={saving}
                                    onClick={() => updateStatus(selectedBusiness.id, "Rejected")}
                                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    Reject
                                </button>
                            )}

                            {selectedBusiness.verificationStatus !== "Pending" && (
                                <button
                                    disabled={saving}
                                    onClick={() => updateStatus(selectedBusiness.id, "Pending")}
                                    className="rounded-lg border px-4 py-2 text-sm font-semibold text-gray-700 disabled:opacity-50"
                                >
                                    Mark Pending
                                </button>
                            )}

                            {canBeFeatured(selectedBusiness) &&
                                !selectedBusiness.isFeatured && (
                                    <button
                                        disabled={saving}
                                        onClick={() => updateFeatured(selectedBusiness.id, "feature")}
                                        className="rounded-lg bg-[#8b4565] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                    >
                                        Feature This Month
                                    </button>
                                )}

                            {selectedBusiness.isFeatured && (
                                <button
                                    disabled={saving}
                                    onClick={() => updateFeatured(selectedBusiness.id, "removeFeatured")}
                                    className="rounded-lg border border-[#8b4565] px-4 py-2 text-sm font-semibold text-[#8b4565] disabled:opacity-50"
                                >
                                    Remove Featured
                                </button>
                            )}

                        </div>

                        {selectedBusiness.verificationStatus === "Verified" &&
                            !canBeFeatured(selectedBusiness) &&
                            !selectedBusiness.isFeatured && (
                                <p className="mt-3 text-xs text-gray-500">
                                    This business needs an active, paid membership to become Featured.
                                </p>
                            )}

                        {saving && (
                            <p className="mt-3 text-sm text-gray-500">
                                Updating business...
                            </p>
                        )}

                        <button
                            onClick={() => setSelectedBusiness(null)}
                            className="mt-5 w-full rounded-lg border py-3 text-sm font-semibold text-gray-600"
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

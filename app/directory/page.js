
"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { categories, cities } from "@/data/businesses";

// Reusable component for displaying business images
function DirectoryImage({
    imageId,
    alt,
    initials = "WB",
    className = "",
}) {
    const [imageFailed, setImageFailed] = useState(false);

    const normalizedImageId =
        typeof imageId === "string" ? imageId.trim() : "";

    const imageUrl = normalizedImageId
        ? `/api/directory/images?id=${encodeURIComponent(normalizedImageId)}`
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

export default function DirectoryPage() {
    const [businesses, setBusinesses] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedCity, setSelectedCity] = useState("All Cities");
    const [selectedBusiness, setSelectedBusiness] = useState(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch verified businesses from MongoDB
    useEffect(() => {
        let cancelled = false;

        const fetchBusinesses = async () => {
            try {
                setIsLoading(true);
                setError("");

                const response = await fetch("/api/directory", {
                    cache: "no-store",
                });

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Unable to load businesses."
                    );
                }

                if (!cancelled) {
                    setBusinesses(
                        Array.isArray(data.businesses)
                            ? data.businesses
                            : []
                    );
                }

            } catch (error) {
                if (!cancelled) {
                    setError(
                        error.message || "Unable to load business directory."
                    );
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        fetchBusinesses();

        return () => {
            cancelled = true;
        };
    }, []);

    // Find Featured Business of the Month
    const featuredBusiness = businesses.find(
        (business) => business.isFeatured === true
    );

    // Search and filter businesses
    const filteredBusinesses = businesses.filter((business) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            (business.name || "").toLowerCase().includes(searchText) ||
            (business.owner || "").toLowerCase().includes(searchText) ||
            (business.city || "").toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            business.category === selectedCategory;

        const matchesCity =
            selectedCity === "All Cities" ||
            business.city === selectedCity;

        return matchesSearch && matchesCategory && matchesCity;
    });

    // WhatsApp link
    const getWhatsAppLink = (phone) => {
        const number = (phone || "").replace(/\D/g, "");
        return number ? `https://wa.me/${number}` : "";
    };

    // Open featured business in directory results
    const exploreFeaturedBusiness = () => {
        if (!featuredBusiness) return;

        setSearch(featuredBusiness.name);
        setSelectedCategory("All");
        setSelectedCity("All Cities");
        setSelectedBusiness(featuredBusiness);
    };

    // Show products and services
    const formatBusinessDetails = (value) => {
        if (Array.isArray(value)) {
            return value.filter(Boolean).join("\n");
        }

        return typeof value === "string" ? value.trim() : "";
    };

    // Get valid gallery image IDs
    const getGalleryImages = (business) => {
        if (!Array.isArray(business?.galleryImageIds)) {
            return [];
        }

        return business.galleryImageIds.filter(
            (imageId) =>
                typeof imageId === "string" && imageId.trim() !== ""
        );
    };

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#fffaf7] text-[#382331]">

                {/* Hero */}
                <section className="bg-[#542642] px-6 py-20 text-center text-white">
                    <p className="mb-4 text-sm uppercase tracking-[3px] text-[#f3c58b]">
                        Women Business Club
                    </p>

                    <h1 className="mb-5 text-4xl font-bold md:text-6xl">
                        Member Business Directory
                    </h1>

                    <p className="mx-auto max-w-2xl text-lg text-white/80">
                        Discover amazing businesses built by women
                        entrepreneurs in our community.
                    </p>
                </section>

                {/* Featured Business of the Month */}
                {!isLoading && !error && featuredBusiness && (
                    <section className="mx-auto max-w-7xl px-6 pt-12">

                        <div className="overflow-hidden rounded-3xl border border-[#e9cbd9] bg-white shadow-sm">

                            <div className="bg-[#542642] px-6 py-5 text-white sm:px-8">
                                <p className="text-xs font-semibold uppercase tracking-[3px] text-[#f3c58b]">
                                    Women Business Club
                                </p>

                                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                                    Featured Business of the Month
                                </h2>

                                <p className="mt-2 text-sm text-white/75">
                                    Discover this month's specially featured member business.
                                </p>
                            </div>

                            <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">

                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-[#f8edf2] px-3 py-1 text-xs font-bold text-[#8b4565]">
                                            Featured Business
                                        </span>

                                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                            Verified Business
                                        </span>
                                    </div>

                                    <div className="mt-5 flex items-center gap-4">

                                        {/* Featured Business Photo */}
                                        <DirectoryImage
                                            imageId={featuredBusiness.profilePhotoId}
                                            alt={`${featuredBusiness.name} profile photo`}
                                            initials={featuredBusiness.initials}
                                            className="h-16 w-16 rounded-full text-xl"
                                        />

                                        <div className="min-w-0">
                                            <h3 className="break-words text-xl font-bold text-[#512d40] sm:text-2xl">
                                                {featuredBusiness.name}
                                            </h3>

                                            <p className="mt-1 text-sm text-gray-500">
                                                {featuredBusiness.owner}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {featuredBusiness.category && (
                                            <span className="rounded-full bg-[#f5eaf0] px-3 py-1 text-xs text-[#542642]">
                                                {featuredBusiness.category}
                                            </span>
                                        )}

                                        {featuredBusiness.city && (
                                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                                                {featuredBusiness.city}
                                            </span>
                                        )}
                                    </div>

                                    <p className="mt-4 max-w-2xl text-sm leading-6 text-gray-600">
                                        {featuredBusiness.description ||
                                            "Discover this featured business and learn more about its services."}
                                    </p>
                                </div>

                                <div>
                                    <button
                                        type="button"
                                        onClick={exploreFeaturedBusiness}
                                        className="w-full rounded-xl bg-[#8b4565] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#713650] sm:w-auto"
                                    >
                                        Explore Business
                                    </button>
                                </div>

                            </div>
                        </div>
                    </section>
                )}

                {/* Search and Filters */}
                <section className="mx-auto max-w-7xl px-6 py-12">
                    <div className="rounded-2xl border border-[#f1e3df] bg-white p-6 shadow-sm">

                        <input
                            type="text"
                            placeholder="Search business, owner or city..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 px-5 py-3 outline-none focus:border-[#542642]"
                        />

                        <div className="mt-5 grid gap-4 md:grid-cols-2">

                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none"
                            >
                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {category === "All"
                                            ? "All Categories"
                                            : category}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={selectedCity}
                                onChange={(e) => setSelectedCity(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none"
                            >
                                {cities.map((city) => (
                                    <option key={city} value={city}>
                                        {city}
                                    </option>
                                ))}
                            </select>

                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-gray-500">
                                {isLoading
                                    ? "Loading businesses..."
                                    : `${filteredBusinesses.length} businesses found`}
                            </p>

                            <button
                                onClick={() => {
                                    setSearch("");
                                    setSelectedCategory("All");
                                    setSelectedCity("All Cities");
                                    setSelectedBusiness(null);
                                }}
                                className="font-semibold text-[#542642] hover:underline"
                            >
                                Clear Filters
                            </button>
                        </div>
                    </div>
                </section>

                {/* Business Cards */}
                <section className="mx-auto max-w-7xl px-6 pb-20">

                    {isLoading && (
                        <div className="py-16 text-center">
                            <p className="text-gray-500">
                                Loading verified businesses...
                            </p>
                        </div>
                    )}

                    {!isLoading && error && (
                        <div className="py-16 text-center">
                            <h2 className="mb-3 text-xl font-bold text-red-700">
                                Unable to Load Directory
                            </h2>

                            <p className="text-gray-500">
                                {error}
                            </p>

                            <button
                                onClick={() => window.location.reload()}
                                className="mt-5 rounded-xl bg-[#542642] px-6 py-3 font-semibold text-white"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {!isLoading && !error && (
                        <>
                            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

                                {filteredBusinesses.map((business) => (
                                    <div
                                        key={business.id}
                                        className="rounded-2xl border border-[#f1e3df] bg-white p-7 shadow-sm transition hover:shadow-lg"
                                    >

                                        {/* Business Basic Details */}
                                        <div className="mb-5 flex items-center gap-4">

                                            {/* Business Profile Photo */}
                                            <DirectoryImage
                                                imageId={business.profilePhotoId}
                                                alt={`${business.name} profile photo`}
                                                initials={business.initials}
                                                className="h-16 w-16 rounded-full text-xl"
                                            />

                                            <div className="min-w-0">
                                                <h2 className="break-words text-lg font-bold">
                                                    {business.name}
                                                </h2>

                                                <p className="text-sm text-gray-500">
                                                    {business.owner}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Business Badges */}
                                        <div className="mb-4 flex flex-wrap items-center gap-2">
                                            <span className="rounded-full bg-[#f5eaf0] px-3 py-1 text-xs text-[#542642]">
                                                {business.category}
                                            </span>

                                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                Verified Business
                                            </span>

                                            {business.isFeatured && (
                                                <span className="rounded-full bg-[#f8edf2] px-3 py-1 text-xs font-semibold text-[#8b4565]">
                                                    Featured
                                                </span>
                                            )}
                                        </div>

                                        {/* Location */}
                                        {business.city && (
                                            <p className="mb-2 text-sm text-gray-500">
                                                <span className="font-semibold">
                                                    Location:
                                                </span>{" "}
                                                {business.city}
                                            </p>
                                        )}

                                        {/* Description */}
                                        <p className="mb-6 text-sm leading-6 text-gray-600">
                                            {business.description ||
                                                "Discover this business and learn more about its services."}
                                        </p>

                                        {/* View Profile Button */}
                                        <button
                                            onClick={() =>
                                                setSelectedBusiness(
                                                    selectedBusiness?.id === business.id
                                                        ? null
                                                        : business
                                                )
                                            }
                                            className="w-full rounded-xl bg-[#542642] py-3 font-semibold text-white transition hover:bg-[#70405b]"
                                        >
                                            {selectedBusiness?.id === business.id
                                                ? "Close Profile"
                                                : "View Profile"}
                                        </button>

                                        {/* Expanded Business Profile */}
                                        {selectedBusiness?.id === business.id && (
                                            <div className="mt-5 border-t border-[#f1e3df] pt-5">

                                                {/* About Business */}
                                                <h3 className="mb-2 font-bold text-[#512d40]">
                                                    About Business
                                                </h3>

                                                <p className="mb-5 whitespace-pre-line text-sm leading-6 text-gray-600">
                                                    {business.about ||
                                                        business.description ||
                                                        "No business description available."}
                                                </p>

                                                {/* Business Gallery */}
                                                {getGalleryImages(business).length > 0 && (
                                                    <div className="mb-6">
                                                        <h3 className="mb-3 font-bold text-[#512d40]">
                                                            Business Gallery
                                                        </h3>

                                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                                            {getGalleryImages(business).map(
                                                                (imageId, index) => (
                                                                    <DirectoryImage
                                                                        key={`${business.id}-${imageId}-${index}`}
                                                                        imageId={imageId}
                                                                        alt={`${business.name} gallery photo ${index + 1}`}
                                                                        initials="WB"
                                                                        className="aspect-square w-full rounded-xl text-sm"
                                                                    />
                                                                )
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Products */}
                                                {formatBusinessDetails(business.products) && (
                                                    <div className="mb-5">
                                                        <h3 className="mb-2 font-bold text-[#512d40]">
                                                            Products
                                                        </h3>

                                                        <p className="whitespace-pre-line text-sm leading-6 text-gray-600">
                                                            {formatBusinessDetails(business.products)}
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Services */}
                                                {formatBusinessDetails(business.services) && (
                                                    <div className="mb-5">
                                                        <h3 className="mb-2 font-bold text-[#512d40]">
                                                            Services
                                                        </h3>

                                                        <p className="whitespace-pre-line text-sm leading-6 text-gray-600">
                                                            {formatBusinessDetails(business.services)}
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Price Range */}
                                                {business.priceRange && (
                                                    <div className="mb-5">
                                                        <h3 className="mb-2 font-bold text-[#512d40]">
                                                            Price Range
                                                        </h3>

                                                        <p className="text-sm font-semibold text-[#8b4565]">
                                                            {business.priceRange}
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Website */}
                                                {business.website && (
                                                    <p className="mb-3 break-all text-sm text-gray-600">
                                                        <span className="font-semibold">
                                                            Website:
                                                        </span>{" "}
                                                        <a
                                                            href={
                                                                /^https?:\/\//i.test(business.website)
                                                                    ? business.website
                                                                    : `https://${business.website}`
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-[#8b4565] hover:underline"
                                                        >
                                                            Visit Website
                                                        </a>
                                                    </p>
                                                )}

                                                {/* Instagram */}
                                                {business.instagram && (
                                                    <p className="mb-3 break-all text-sm text-gray-600">
                                                        <span className="font-semibold">
                                                            Instagram:
                                                        </span>{" "}
                                                        <a
                                                            href={
                                                                /^https?:\/\//i.test(business.instagram)
                                                                    ? business.instagram
                                                                    : `https://instagram.com/${business.instagram.replace(/^@/, "")}`
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-[#8b4565] hover:underline"
                                                        >
                                                            Visit Instagram
                                                        </a>
                                                    </p>
                                                )}

                                                {/* LinkedIn */}
                                                {business.linkedin && (
                                                    <p className="mb-3 break-all text-sm text-gray-600">
                                                        <span className="font-semibold">
                                                            LinkedIn:
                                                        </span>{" "}
                                                        <a
                                                            href={
                                                                /^https?:\/\//i.test(business.linkedin)
                                                                    ? business.linkedin
                                                                    : `https://www.linkedin.com/in/${business.linkedin.replace(/^@/, "")}`
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-[#8b4565] hover:underline"
                                                        >
                                                            Visit LinkedIn
                                                        </a>
                                                    </p>
                                                )}

                                                {/* Facebook */}
                                                {business.facebook && (
                                                    <p className="mb-3 break-all text-sm text-gray-600">
                                                        <span className="font-semibold">
                                                            Facebook:
                                                        </span>{" "}
                                                        <a
                                                            href={
                                                                /^https?:\/\//i.test(business.facebook)
                                                                    ? business.facebook
                                                                    : `https://www.facebook.com/${business.facebook.replace(/^@/, "")}`
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-[#8b4565] hover:underline"
                                                        >
                                                            Visit Facebook
                                                        </a>
                                                    </p>
                                                )}

                                                {/* Email */}
                                                {business.email && (
                                                    <p className="mb-3 break-all text-sm text-gray-600">
                                                        <span className="font-semibold">
                                                            Email:
                                                        </span>{" "}
                                                        {business.email}
                                                    </p>
                                                )}

                                                {/* WhatsApp Contact */}
                                                {business.phone &&
                                                    getWhatsAppLink(business.phone) && (
                                                        <a
                                                            href={getWhatsAppLink(business.phone)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="block rounded-lg bg-green-600 py-2 text-center font-semibold text-white transition hover:bg-green-700"
                                                        >
                                                            Contact on WhatsApp
                                                        </a>
                                                    )}

                                                {/* No Public Contact */}
                                                {!business.email &&
                                                    !business.phone &&
                                                    !business.website &&
                                                    !business.instagram &&
                                                    !business.linkedin &&
                                                    !business.facebook && (
                                                        <p className="text-xs text-gray-500">
                                                            Contact details are not publicly shared by this business owner.
                                                        </p>
                                                    )}

                                            </div>
                                        )}
                                    </div>
                                ))}

                            </div>

                            {/* Empty State */}
                            {filteredBusinesses.length === 0 && (
                                <div className="py-16 text-center">
                                    <h2 className="mb-3 text-2xl font-bold">
                                        No Verified Businesses Found
                                    </h2>

                                    <p className="text-gray-500">
                                        Try changing your search or filters.
                                    </p>
                                </div>
                            )}
                        </>
                    )}
                </section>

            </main>

            <Footer />
        </>
    );
}

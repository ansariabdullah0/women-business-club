
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const videoItems = [
  {
    id: 1,
    title: "Business Collaboration",
    category: "Community",
    video: "/videos/collaboration.mp4",
    description:
      "A glimpse of women working together and sharing ideas.",
  },
  {
    id: 2,
    title: "Learning & Workshops",
    category: "Workshops",
    video: "/videos/workshop.mp4",
    description:
      "Learning, knowledge sharing and business development.",
  },
  {
    id: 3,
    title: "Women Working Together",
    category: "Meetups",
    video: "/videos/women-team.mp4",
    description:
      "A community built around connection and collaboration.",
  },
];

function formatDate(value) {
  if (!value) return "Date not available";

  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00`
      : value
  );

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function GalleryPage() {
  const [albums, setAlbums] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // LOAD ONLY PUBLICLY PUBLISHED EVENT ALBUMS
  const loadPublicGallery = async () => {
    try {
      setLoadError("");

      const response = await fetch("/api/event-gallery", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load event photos."
        );
      }

      setAlbums(
        Array.isArray(data.albums) ? data.albums : []
      );
    } catch (error) {
      console.error("Public gallery load error:", error);

      setLoadError(
        error.message || "Unable to load event photos."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPublicGallery();
  }, []);

  // DYNAMIC EVENT CATEGORIES
  const categories = [
    "All",
    ...new Set(
      albums
        .map((album) => album.type)
        .filter(Boolean)
    ),
  ];

  const filteredAlbums =
    activeCategory === "All"
      ? albums
      : albums.filter(
        (album) => album.type === activeCategory
      );

  const totalPhotos = filteredAlbums.reduce(
    (total, album) =>
      total + (album.photos?.length || 0),
    0
  );

  const openImage = (photo, album) => {
    setSelectedImage({
      image: photo.url,
      title: album.title,
      category: album.type,
      date: album.date,
      location: album.location,
      description: album.description,
    });
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen overflow-hidden bg-[#fffaf7]">

        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-[#542642] px-6 py-20 text-white md:py-28">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#e8bfd2]">
              Moments That Connect Us
            </p>

            <h1 className="mt-5 text-4xl font-semibold leading-tight md:text-6xl">
              Our Community,
              <span className="block font-serif italic text-[#edc2d5]">
                Our Stories.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 md:text-lg">
              Explore real moments from Women Business
              Club events, workshops, meetups and
              community gatherings.
            </p>

            <Link
              href="/events"
              className="mt-8 inline-flex rounded-full bg-white px-7 py-4 text-sm font-semibold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f8eaf0]"
            >
              Explore Our Events →
            </Link>
          </div>
        </section>

        {/* ADMIN UPLOADED EVENT PHOTOS */}
        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                Official Event Photographs
              </p>

              <h2 className="mt-4 text-3xl font-semibold text-[#542642] md:text-4xl">
                Our Event Memories
              </h2>

              <p className="mt-4 max-w-2xl leading-7 text-[#78636e]">
                Explore photographs from completed
                Women Business Club events and
                community experiences.
              </p>
            </div>

            {!loading && !loadError && albums.length > 0 && (
              <span className="text-sm font-semibold text-[#a4517c]">
                {totalPhotos} Photos
              </span>
            )}
          </div>

          {/* LOADING */}
          {loading && (
            <div className="mt-12 rounded-2xl border border-[#ead7e0] bg-white px-5 py-14 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#ead7e0] border-t-[#542642]" />

              <p className="mt-4 text-sm font-medium text-[#78636e]">
                Loading event photographs...
              </p>
            </div>
          )}

          {/* API ERROR */}
          {!loading && loadError && (
            <div className="mt-12 rounded-2xl border border-red-200 bg-red-50 px-5 py-10 text-center">
              <h3 className="font-semibold text-red-700">
                Unable to Load Event Photos
              </h3>

              <p className="mt-2 text-sm text-red-600">
                {loadError}
              </p>

              <button
                type="button"
                onClick={loadPublicGallery}
                className="mt-5 rounded-full bg-[#542642] px-6 py-3 text-sm font-semibold text-white hover:bg-[#713653]"
              >
                Try Again
              </button>
            </div>
          )}

          {/* NO ADMIN UPLOADED PHOTOS */}
          {!loading && !loadError && albums.length === 0 && (
            <div className="mt-12 rounded-2xl border border-dashed border-[#d9bdcb] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f8edf2]">
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#8b4565"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="m21 15-5-5L5 21" />
                </svg>
              </div>

              <h3 className="mt-5 text-xl font-semibold text-[#542642]">
                No Event Photos Have Been Uploaded Yet
              </h3>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#78636e]">
                Event photographs will appear here once
                the Women Business Club admin uploads
                and publishes them.
              </p>
            </div>
          )}

          {/* DYNAMIC CATEGORY FILTERS */}
          {!loading && !loadError && albums.length > 0 && (
            <>
              <div className="mt-10 flex flex-wrap gap-3">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      setActiveCategory(category)
                    }
                    aria-pressed={
                      activeCategory === category
                    }
                    className={`rounded-full border px-6 py-3 text-sm font-semibold transition ${activeCategory === category
                      ? "border-[#542642] bg-[#542642] text-white"
                      : "border-[#e8d8df] bg-white text-[#542642] hover:border-[#a4517c] hover:bg-[#f8edf2]"
                      }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* EVENT ALBUMS */}
              <div className="mt-10 space-y-12">
                {filteredAlbums.map((album) => (
                  <article
                    key={album.eventId}
                    className="overflow-hidden rounded-3xl border border-[#f0dfe7] bg-white shadow-sm"
                  >
                    {/* ALBUM INFORMATION */}
                    <div className="border-b border-[#f0dfe7] p-6 sm:p-8">
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                            {album.type || "Event"}
                          </p>

                          <h3 className="mt-3 text-2xl font-semibold text-[#542642]">
                            {album.title}
                          </h3>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#78636e]">
                            <span>
                              {formatDate(album.date)}
                            </span>

                            {album.time && (
                              <span>
                                {album.time}
                              </span>
                            )}

                            {album.location && (
                              <span>
                                {album.location}
                              </span>
                            )}
                          </div>

                          {album.description && (
                            <p className="mt-4 max-w-3xl text-sm leading-7 text-[#78636e]">
                              {album.description}
                            </p>
                          )}
                        </div>

                        <span className="w-fit shrink-0 rounded-full bg-[#f8edf2] px-4 py-2 text-xs font-semibold text-[#8b4565]">
                          {album.photoCount} Photos
                        </span>
                      </div>
                    </div>

                    {/* ALBUM PHOTOS */}
                    <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
                      {album.photos.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() =>
                            openImage(photo, album)
                          }
                          aria-label={`View photo from ${album.title}`}
                          className="group relative overflow-hidden rounded-2xl bg-[#f4e5ec] text-left"
                        >
                          <div className="aspect-[4/3] overflow-hidden">
                            <img
                              src={photo.url}
                              alt={`${album.title} event photograph`}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          </div>

                          <div className="absolute inset-0 flex items-center justify-center bg-[#542642]/0 transition group-hover:bg-[#542642]/25">
                            <span className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#542642] opacity-0 shadow-lg transition group-hover:opacity-100">
                              View Photo
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </article>
                ))}

                {filteredAlbums.length === 0 && (
                  <p className="py-12 text-center text-[#78636e]">
                    No event albums found in this category.
                  </p>
                )}
              </div>
            </>
          )}
        </section>

        {/* IMAGE LIGHTBOX */}
        {selectedImage && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Event photograph preview"
            onClick={() => setSelectedImage(null)}
          >
            <div
              className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl font-semibold text-[#542642] shadow-lg transition hover:bg-[#f8eaf0]"
                aria-label="Close image preview"
              >
                ×
              </button>

              <img
                src={selectedImage.image}
                alt={`${selectedImage.title} event photograph`}
                className="max-h-[72vh] w-full bg-[#f4e5ec] object-contain"
              />

              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                  {selectedImage.category || "Event"}
                </p>

                <h3 className="mt-2 text-xl font-semibold text-[#542642]">
                  {selectedImage.title}
                </h3>

                <p className="mt-2 text-sm text-[#78636e]">
                  {formatDate(selectedImage.date)}
                  {selectedImage.location
                    ? ` · ${selectedImage.location}`
                    : ""}
                </p>

                {selectedImage.description && (
                  <p className="mt-3 text-sm leading-6 text-[#78636e]">
                    {selectedImage.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* EXISTING VIDEO GALLERY - PRESERVED */}
        <section className="bg-[#f8eaf0] px-6 py-20 md:py-24">
          <div className="mx-auto max-w-7xl">

            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                Beyond Photographs
              </p>

              <h2 className="mt-4 text-3xl font-semibold text-[#542642] md:text-4xl">
                Community Video Gallery
              </h2>

              <p className="mt-5 leading-7 text-[#78636e]">
                Explore video moments that highlight learning,
                collaboration and the spirit of our business community.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {videoItems.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-3xl border border-[#f0dfe7] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <video
                    src={item.video}
                    controls
                    muted
                    playsInline
                    preload="metadata"
                    aria-label={item.title}
                    className="h-60 w-full bg-[#542642] object-cover"
                  />

                  <div className="p-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                      {item.category}
                    </p>

                    <h3 className="mt-3 text-xl font-semibold text-[#542642]">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-[#78636e]">
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* COMMUNITY CTA */}
        <section className="bg-white px-6 py-20 md:py-24">
          <div className="mx-auto max-w-5xl rounded-[2rem] bg-[#542642] px-7 py-14 text-center text-white shadow-xl md:px-16">

            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#e8bfd2]">
              Create Your Own Story
            </p>

            <h2 className="mt-5 text-3xl font-semibold leading-tight md:text-4xl">
              Be Part of Our Next Story.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-8 text-white/75">
              Join a community where women support women,
              exchange ideas and discover new business opportunities.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/register"
                className="rounded-full bg-white px-8 py-4 text-sm font-semibold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f8eaf0]"
              >
                Join Our Community →
              </Link>

              <Link
                href="/membership"
                className="rounded-full border border-white/50 px-8 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Explore Membership
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}


"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const galleryItems = [
  {
    id: 1,
    title: "Muslim Women in Business",
    category: "Entrepreneurs",
    image: "/images/indian-women/muslim-entrepreneur.jpg",
    description:
      "Celebrating women entrepreneurs from diverse Muslim communities.",
    alt: "Woman wearing a hijab in a professional setting",
  },
  {
    id: 2,
    title: "Indian Women Entrepreneurs",
    category: "Entrepreneurs",
    image: "/images/indian-women/hindu-entrepreneur.jpg",
    description:
      "Recognising the creativity and ambition of women building businesses.",
    alt: "Indian woman in traditional attire",
  },
  {
    id: 3,
    title: "Maharashtrian Business Community",
    category: "Community",
    image: "/images/indian-women/maharashtrian-entrepreneur.jpg",
    description:
      "Celebrating the entrepreneurial spirit and cultural diversity of Maharashtra.",
    alt: "Woman in Maharashtrian traditional styling",
  },
  {
    id: 4,
    title: "South Indian Women Entrepreneurs",
    category: "Community",
    image: "/images/indian-women/south-indian-entrepreneur.jpg",
    description:
      "Highlighting women and their business journeys across South India.",
    alt: "Woman in South Indian traditional styling",
  },
];

const categories = [
  "All",
  "Entrepreneurs",
  "Community",
];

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

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState(null);

  const filteredItems =
    activeCategory === "All"
      ? galleryItems
      : galleryItems.filter(
          (item) => item.category === activeCategory
        );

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
              Explore the people, cultures, business journeys and
              experiences that bring the Women Business Club community
              together.
            </p>

            <Link
              href="/events"
              className="mt-8 inline-flex rounded-full bg-white px-7 py-4 text-sm font-semibold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f8eaf0]"
            >
              Explore Our Events →
            </Link>
          </div>
        </section>

        {/* PHOTO GALLERY */}
        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                Photo Collection
              </p>

              <h2 className="mt-4 text-3xl font-semibold text-[#542642] md:text-4xl">
                Celebrating Women & Diversity
              </h2>

              <p className="mt-4 max-w-2xl leading-7 text-[#78636e]">
                Discover women entrepreneurs from different cultural
                and regional backgrounds. Every woman has a story worth
                celebrating.
              </p>
            </div>

            <span className="text-sm font-semibold text-[#a4517c]">
              {filteredItems.length} Photos
            </span>
          </div>

          {/* CATEGORY FILTERS */}
          <div className="mt-10 flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={`rounded-full border px-6 py-3 text-sm font-semibold transition ${
                  activeCategory === category
                    ? "border-[#542642] bg-[#542642] text-white"
                    : "border-[#e8d8df] bg-white text-[#542642] hover:border-[#a4517c] hover:bg-[#f8edf2]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* GALLERY GRID */}
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-3xl border border-[#f0dfe7] bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <button
                  type="button"
                  onClick={() => setSelectedImage(item)}
                  className="block w-full text-left"
                  aria-label={`View ${item.title} image`}
                >
                  <div className="relative h-[340px] overflow-hidden bg-[#f4e5ec]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-[#542642]/0 transition group-hover:bg-[#542642]/20">
                      <span className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#542642] opacity-0 shadow-lg transition group-hover:opacity-100">
                        View Photo
                      </span>
                    </div>
                  </div>
                </button>

                <div className="p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                    {item.category}
                  </p>

                  <h3 className="mt-3 text-lg font-semibold text-[#542642]">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#78636e]">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <p className="py-12 text-center text-[#78636e]">
              No photos found in this category.
            </p>
          )}

          <p className="mt-8 text-center text-xs leading-6 text-[#93828a]">
            These cultural photographs are illustrative community visuals,
            not verified individual member profiles or records of specific
            WBC events.
          </p>
        </section>

        {/* IMAGE LIGHTBOX */}
        {selectedImage && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Gallery image preview"
          >
            <div className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">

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
                alt={selectedImage.alt}
                className="max-h-[72vh] w-full bg-[#f4e5ec] object-contain"
              />

              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                  {selectedImage.category}
                </p>

                <h3 className="mt-2 text-xl font-semibold text-[#542642]">
                  {selectedImage.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#78636e]">
                  {selectedImage.description}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* VIDEO GALLERY */}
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
              Join a community where women support women, exchange ideas
              and discover new business opportunities.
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

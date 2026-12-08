
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { successStories, testimonials } from "@/data/successStories";

export const metadata = {
    title: "Success Stories | Women Business Club",
    description:
        "Discover inspiring journeys, achievements and experiences of women entrepreneurs in the Women Business Club community.",
};

const communityImages = [
    {
        image: "/images/indian-women/muslim-entrepreneur.jpg",
        alt: "Woman entrepreneur in a professional setting",
        label: "Different Communities",
    },
    {
        image: "/images/indian-women/hindu-entrepreneur.jpg",
        alt: "Indian woman entrepreneur",
        label: "Shared Ambitions",
    },
    {
        image: "/images/indian-women/maharashtrian-entrepreneur.jpg",
        alt: "Woman entrepreneur in Maharashtrian traditional styling",
        label: "Regional Diversity",
    },
    {
        image: "/images/indian-women/south-indian-entrepreneur.jpg",
        alt: "Woman entrepreneur in South Indian traditional styling",
        label: "Entrepreneurship",
    },
];

export default function SuccessStoriesPage() {
    const publishedStories = successStories.filter(
        (story) => story.published === true
    );

    const featuredStory = publishedStories.find(
        (story) => story.featured === true
    );

    const otherStories = publishedStories.filter(
        (story) => story.featured !== true
    );

    const publishedTestimonials = testimonials.filter(
        (item) => item.published === true
    );

    return (
        <>
            <Navbar />

            <main className="min-h-screen overflow-hidden bg-[#fffaf7] text-[#382331]">
                {/* HERO SECTION */}
                <section className="relative overflow-hidden bg-[#542642] px-6 py-20 text-white md:py-28">
                    <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
                    <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full border border-white/10" />

                    <div className="relative mx-auto max-w-7xl">
                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#e8bfd2]">
                            Women Business Club
                        </p>

                        <div className="mt-6 grid items-end gap-10 md:grid-cols-2">
                            <h1 className="text-4xl font-semibold leading-tight md:text-6xl">
                                Stories That
                                <span className="block font-serif italic text-[#edc2d5]">
                                    Inspire.
                                </span>
                            </h1>

                            <p className="max-w-xl leading-8 text-white/75 md:text-lg">
                                Every business has a journey. Discover the experiences,
                                achievements and determination of women entrepreneurs building
                                their dreams and supporting one another.
                            </p>
                        </div>
                    </div>
                </section>

                {/* INTRODUCTION */}
                <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
                    <div className="grid items-center gap-12 lg:grid-cols-2">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                Every Journey Matters
                            </p>

                            <h2 className="mt-5 text-3xl font-semibold leading-tight text-[#542642] md:text-5xl">
                                Behind Every Business Is a Story Worth Sharing.
                            </h2>

                            <p className="mt-6 leading-8 text-[#78636e]">
                                Behind every business is a journey filled with ideas, effort,
                                learning and determination. These stories recognise the women
                                who turn their ambitions into meaningful work.
                            </p>

                            <p className="mt-5 leading-8 text-[#78636e]">
                                Women Business Club aims to provide a platform where
                                entrepreneurs can share their experiences, celebrate
                                achievements and inspire other women to take their next step.
                            </p>

                            <p className="mt-7 font-serif text-2xl italic text-[#7c365d]">
                                Come Together, Grow Together.
                            </p>
                        </div>

                        {/* CULTURAL DIVERSITY IMAGE GRID */}
                        <div className="grid grid-cols-2 gap-3">
                            {communityImages.map((item, index) => (
                                <div
                                    key={item.image}
                                    className={`relative overflow-hidden rounded-2xl ${index % 2 === 0 ? "mt-6" : "mb-6"
                                        }`}
                                >
                                    <img
                                        src={item.image}
                                        alt={item.alt}
                                        loading="lazy"
                                        className="h-56 w-full object-cover transition duration-500 hover:scale-105 sm:h-64"
                                    />

                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                                        <p className="text-xs font-semibold text-white">
                                            {item.label}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="mt-8 text-center text-xs leading-6 text-[#93828a]">
                        These photographs are illustrative visuals representing community
                        diversity. They are not photographs of the individual members
                        whose stories appear below.
                    </p>
                </section>

                {/* SAMPLE CONTENT NOTICE */}
                <section className="mx-auto max-w-7xl px-6 pb-4 lg:px-10">
                    <div className="rounded-2xl border border-[#ead5df] bg-white px-6 py-5">
                        <p className="text-sm font-semibold text-[#542642]">
                            Website preview content
                        </p>
                        <p className="mt-2 text-sm leading-7 text-[#78636e]">
                            The stories and testimonials currently displayed are sample
                            development entries. Before the website goes live, replace them
                            with verified member experiences, approved business details and
                            content shared with the individuals&apos; permission.
                        </p>
                    </div>
                </section>

                {/* FEATURED SUCCESS STORY */}
                {featuredStory && (
                    <section className="bg-[#f8eaf0] px-6 py-20 md:py-24">
                        <div className="mx-auto max-w-7xl">
                            <div className="mb-10">
                                <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                    Featured Entrepreneur
                                </p>

                                <h2 className="mt-4 text-3xl font-semibold text-[#542642] md:text-4xl">
                                    Featured Success Story
                                </h2>
                            </div>

                            <article className="overflow-hidden rounded-[2rem] border border-[#ead5df] bg-white shadow-lg">
                                <div className="grid md:grid-cols-2">
                                    <div className="flex flex-col justify-center p-8 md:p-14">
                                        <span className="text-xs font-bold uppercase tracking-widest text-[#a36b32]">
                                            Featured Journey
                                        </span>

                                        <h3 className="mt-5 text-3xl font-semibold leading-tight text-[#542642]">
                                            {featuredStory.title}
                                        </h3>

                                        <p className="mt-6 leading-8 text-[#78636e]">
                                            {featuredStory.story}
                                        </p>

                                        {featuredStory.result && (
                                            <div className="mt-8 rounded-2xl bg-[#f8eaf0] p-6">
                                                <p className="text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                                                    Achievement
                                                </p>

                                                <p className="mt-3 text-xl font-semibold text-[#542642]">
                                                    {featuredStory.result}
                                                </p>
                                            </div>
                                        )}

                                        <div className="mt-7">
                                            <p className="text-lg font-bold text-[#542642]">
                                                {featuredStory.name}
                                            </p>

                                            <p className="mt-1 text-sm text-[#78636e]">
                                                {featuredStory.business}
                                            </p>
                                        </div>

                                        <Link
                                            href={`/success-stories/${featuredStory.id}`}
                                            className="mt-8 inline-flex w-fit rounded-full bg-[#7c365d] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#602746]"
                                        >
                                            Read Full Story →
                                        </Link>
                                    </div>

                                    <div className="flex min-h-[350px] items-center justify-center bg-gradient-to-br from-[#7c365d] to-[#542642] p-10">
                                        <div className="text-center">
                                            <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full border-4 border-white/40 bg-white text-5xl font-bold text-[#7c365d] shadow-xl">
                                                {featuredStory.initials}
                                            </div>

                                            <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-[#edc2d5]">
                                                Women Business Club
                                            </p>

                                            <p className="mt-3 font-serif text-3xl italic text-white">
                                                A Journey of Growth
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        </div>
                    </section>
                )}

                {/* ALL PUBLISHED STORIES */}
                <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                Entrepreneur Journeys
                            </p>

                            <h2 className="mt-4 text-3xl font-semibold text-[#542642] md:text-4xl">
                                More Inspiring Journeys
                            </h2>

                            <p className="mt-4 leading-7 text-[#78636e]">
                                Meet the women behind these businesses and discover their
                                entrepreneurial experiences.
                            </p>
                        </div>

                        <span className="text-sm font-semibold text-[#a4517c]">
                            {publishedStories.length} Published Stories
                        </span>
                    </div>

                    {otherStories.length > 0 ? (
                        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                            {otherStories.map((story) => (
                                <article
                                    key={story.id}
                                    className="flex flex-col rounded-3xl border border-[#f0dfe5] bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#f3e6eb] text-xl font-bold text-[#542642]">
                                            {story.initials}
                                        </div>

                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wider text-[#a36b32]">
                                                {story.category}
                                            </p>

                                            <p className="mt-1 text-xs text-[#93828a]">
                                                {story.city}
                                            </p>
                                        </div>
                                    </div>

                                    <h3 className="mt-7 text-xl font-semibold leading-snug text-[#542642]">
                                        {story.title}
                                    </h3>

                                    <p className="mt-4 flex-1 text-sm leading-7 text-[#78636e]">
                                        {story.story}
                                    </p>

                                    {story.result && (
                                        <div className="mt-6 rounded-2xl bg-[#fff6fa] p-5">
                                            <p className="text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                                                Achievement
                                            </p>

                                            <p className="mt-2 font-semibold leading-6 text-[#542642]">
                                                {story.result}
                                            </p>
                                        </div>
                                    )}

                                    <div className="mt-5 border-t border-[#f0e3e8] pt-5">
                                        <p className="font-bold text-[#542642]">{story.name}</p>

                                        <p className="mt-1 text-sm text-[#78636e]">
                                            {story.business}
                                        </p>
                                    </div>

                                    <Link
                                        href={`/success-stories/${story.id}`}
                                        className="mt-6 inline-flex w-fit items-center font-semibold text-[#7c365d] hover:underline"
                                    >
                                        Read Full Story →
                                    </Link>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="mt-12 rounded-3xl border border-dashed border-[#dcb4c6] bg-white px-6 py-14 text-center">
                            <h3 className="text-xl font-semibold text-[#542642]">
                                More Stories Coming Soon
                            </h3>

                            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#78636e]">
                                New entrepreneur journeys and achievements will appear here
                                when they are published by the community.
                            </p>
                        </div>
                    )}
                </section>

                {/* MEMBER TESTIMONIALS */}
                <section className="bg-[#f8eaf0] px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-7xl">
                        <div className="mx-auto max-w-2xl text-center">
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                Community Experiences
                            </p>

                            <h2 className="mt-4 text-3xl font-semibold text-[#542642] md:text-4xl">
                                What Our Members Say
                            </h2>

                            <p className="mt-5 leading-7 text-[#78636e]">
                                Experiences and feedback shared by our community members.
                                These entries are currently sample content for preview.
                            </p>
                        </div>

                        {publishedTestimonials.length > 0 ? (
                            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {publishedTestimonials.map((item) => (
                                    <article
                                        key={item.id}
                                        className="flex flex-col rounded-3xl border border-[#eedde5] bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                                    >
                                        <span className="font-serif text-5xl leading-none text-[#c18b52]">
                                            “
                                        </span>

                                        <p className="mt-4 flex-1 leading-7 text-[#78636e]">
                                            {item.quote}
                                        </p>

                                        <div className="mt-7 border-t border-[#f0e3e8] pt-5">
                                            <h3 className="font-bold text-[#542642]">{item.name}</h3>

                                            <p className="mt-1 text-sm text-[#78636e]">
                                                {item.business}
                                            </p>

                                            <p className="mt-3 text-xs font-semibold text-[#a36b32]">
                                                {item.plan}
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="mt-12 rounded-3xl bg-white px-6 py-12 text-center">
                                <p className="font-semibold text-[#542642]">
                                    Member testimonials will appear here soon.
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                {/* FINAL CTA */}
                <section className="bg-white px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-5xl rounded-[2rem] bg-[#542642] px-7 py-14 text-center text-white shadow-xl md:px-16">
                        <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#e8bfd2]">
                            Come Together, Grow Together
                        </p>

                        <h2 className="mt-5 text-3xl font-semibold md:text-4xl">
                            Your Success Story Starts Here.
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl leading-8 text-white/75">
                            Become part of a supportive community where women connect,
                            collaborate, share experiences and grow their businesses.
                        </p>

                        <Link
                            href="/register"
                            className="mt-8 inline-flex rounded-full bg-white px-8 py-4 font-bold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f5e8ee]"
                        >
                            Join Our Community →
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}

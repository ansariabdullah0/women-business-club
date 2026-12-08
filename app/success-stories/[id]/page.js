
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { successStories } from "@/data/successStories";

export function generateStaticParams() {
    return successStories
        .filter((story) => story.published === true)
        .map((story) => ({
            id: String(story.id),
        }));
}

export async function generateMetadata({ params }) {
    const { id } = await params;

    const story = successStories.find(
        (item) =>
            String(item.id) === String(id) && item.published === true
    );

    if (!story) {
        return {
            title: "Story Not Found | Women Business Club",
        };
    }

    return {
        title: `${story.name} - ${story.title} | Women Business Club`,
        description: story.story,
    };
}

export default async function SuccessStoryDetailPage({ params }) {
    const { id } = await params;

    const story = successStories.find(
        (item) =>
            String(item.id) === String(id) && item.published === true
    );

    // Draft, unpublished or invalid stories are not publicly accessible.
    if (!story) {
        notFound();
    }

    const relatedStories = successStories
        .filter(
            (item) =>
                item.published === true &&
                String(item.id) !== String(story.id)
        )
        .slice(0, 3);

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#fffaf7] text-[#382331]">
                {/* HERO */}
                <section className="relative overflow-hidden bg-[#542642] px-6 py-16 text-white md:py-24">
                    <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
                    <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full border border-white/10" />

                    <div className="relative mx-auto max-w-5xl">
                        <Link
                            href="/success-stories"
                            className="inline-flex items-center text-sm font-semibold text-[#edc2d5] transition hover:text-white"
                        >
                            ← Back to Success Stories
                        </Link>

                        <div className="mt-10 flex flex-wrap items-center gap-3">
                            <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#f1d5e1]">
                                {story.category}
                            </span>

                            {story.featured && (
                                <span className="rounded-full bg-[#edc2d5] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#542642]">
                                    Featured Story
                                </span>
                            )}
                        </div>

                        <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">
                            {story.title}
                        </h1>

                        <p className="mt-6 max-w-3xl text-base leading-8 text-white/75 md:text-lg">
                            Discover the journey, experiences and achievements behind this
                            entrepreneurial story.
                        </p>

                        <div className="mt-9 flex flex-wrap items-center gap-5 border-t border-white/15 pt-7">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-lg font-bold text-[#7c365d]">
                                {story.initials}
                            </div>

                            <div>
                                <p className="font-semibold text-white">{story.name}</p>
                                <p className="mt-1 text-sm text-white/70">
                                    {story.business} · {story.city}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* STORY DETAILS */}
                <section className="mx-auto max-w-5xl px-6 py-16 md:py-20">
                    {/* SAMPLE CONTENT NOTICE */}
                    <div className="mb-10 rounded-2xl border border-[#ead5df] bg-white px-6 py-5">
                        <p className="text-sm font-semibold text-[#542642]">
                            Website preview content
                        </p>
                        <p className="mt-2 text-sm leading-7 text-[#78636e]">
                            This is sample development content. Before public launch, replace
                            it with a verified entrepreneur story and details shared with
                            the individual&apos;s permission.
                        </p>
                    </div>

                    {/* ENTREPRENEUR PROFILE */}
                    <div className="grid gap-8 md:grid-cols-[220px_1fr]">
                        <aside className="h-fit rounded-3xl border border-[#f0dfe5] bg-white p-7 text-center shadow-sm">
                            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#f3e6eb] text-3xl font-bold text-[#542642]">
                                {story.initials}
                            </div>

                            <h2 className="mt-5 text-xl font-bold text-[#542642]">
                                {story.name}
                            </h2>

                            <p className="mt-2 text-sm text-[#78636e]">{story.business}</p>

                            <div className="mt-5 border-t border-[#f0e3e8] pt-5 text-left">
                                <p className="text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                                    Business Category
                                </p>
                                <p className="mt-2 text-sm font-medium text-[#542642]">
                                    {story.category}
                                </p>

                                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                                    Location
                                </p>
                                <p className="mt-2 text-sm font-medium text-[#542642]">
                                    {story.city}
                                </p>
                            </div>
                        </aside>

                        {/* FULL STORY */}
                        <article className="rounded-3xl border border-[#f0dfe5] bg-white p-7 shadow-sm sm:p-10">
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                The Entrepreneur&apos;s Journey
                            </p>

                            <h2 className="mt-4 text-3xl font-semibold leading-tight text-[#542642]">
                                {story.title}
                            </h2>

                            <div className="mt-7 h-1 w-20 rounded-full bg-[#a4517c]" />

                            <div className="mt-8">
                                <p className="whitespace-pre-line text-base leading-8 text-[#78636e]">
                                    {story.story}
                                </p>
                            </div>

                            {/* ACHIEVEMENT */}
                            {story.result && (
                                <div className="mt-10 rounded-2xl bg-[#f8eaf0] p-7">
                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a4517c]">
                                        Key Achievement
                                    </p>

                                    <p className="mt-3 text-2xl font-semibold text-[#542642]">
                                        {story.result}
                                    </p>
                                </div>
                            )}

                            {/* MEMBER QUOTE */}
                            {story.quote && (
                                <div className="mt-10 border-l-4 border-[#a4517c] bg-[#fff8fb] px-6 py-7">
                                    <p className="font-serif text-2xl italic leading-relaxed text-[#542642]">
                                        “{story.quote}”
                                    </p>

                                    <p className="mt-4 text-sm font-semibold text-[#78636e]">
                                        — {story.name}
                                    </p>
                                </div>
                            )}

                            <div className="mt-10 border-t border-[#f0e3e8] pt-7">
                                <p className="font-semibold text-[#542642]">
                                    {story.name}
                                </p>
                                <p className="mt-1 text-sm text-[#78636e]">
                                    {story.business}
                                </p>
                            </div>
                        </article>
                    </div>
                </section>

                {/* RELATED STORIES */}
                {relatedStories.length > 0 && (
                    <section className="bg-[#f8eaf0] px-6 py-16 md:py-20">
                        <div className="mx-auto max-w-7xl">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                        Keep Exploring
                                    </p>

                                    <h2 className="mt-4 text-3xl font-semibold text-[#542642]">
                                        More Entrepreneur Stories
                                    </h2>
                                </div>

                                <Link
                                    href="/success-stories"
                                    className="text-sm font-semibold text-[#7c365d] hover:underline"
                                >
                                    View All Stories →
                                </Link>
                            </div>

                            <div className="mt-10 grid gap-6 md:grid-cols-3">
                                {relatedStories.map((item) => (
                                    <article
                                        key={item.id}
                                        className="rounded-3xl border border-[#eedde5] bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl"
                                    >
                                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f3e6eb] font-bold text-[#542642]">
                                            {item.initials}
                                        </div>

                                        <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#a4517c]">
                                            {item.category}
                                        </p>

                                        <h3 className="mt-3 text-xl font-semibold leading-snug text-[#542642]">
                                            {item.title}
                                        </h3>

                                        <p className="mt-3 text-sm text-[#78636e]">
                                            {item.name} · {item.city}
                                        </p>

                                        <Link
                                            href={`/success-stories/${item.id}`}
                                            className="mt-6 inline-flex text-sm font-semibold text-[#7c365d] hover:underline"
                                        >
                                            Read Full Story →
                                        </Link>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* JOIN COMMUNITY CTA */}
                <section className="bg-white px-6 py-16 md:py-20">
                    <div className="mx-auto max-w-5xl rounded-[2rem] bg-[#542642] px-7 py-14 text-center text-white md:px-16">
                        <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#e8bfd2]">
                            Come Together, Grow Together
                        </p>

                        <h2 className="mt-5 text-3xl font-semibold md:text-4xl">
                            Your Story Could Inspire Someone Next.
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl leading-8 text-white/75">
                            Join a community where women connect, collaborate, share
                            experiences and support one another&apos;s business journeys.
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

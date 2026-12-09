
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const communityImages = [
    {
        src: "/images/indian-women/muslim-entrepreneur.jpg",
        alt: "Woman entrepreneur in a professional setting",
        className: "h-56",
    },
    {
        src: "/images/indian-women/hindu-entrepreneur.jpg",
        alt: "Indian woman entrepreneur",
        className: "h-72",
        objectPosition: "center 35%",
    },
    {
        src: "/images/indian-women/maharashtrian-entrepreneur.jpg",
        alt: "Woman entrepreneur in traditional styling",
        className: "h-72",
    },
    {
        src: "/images/indian-women/south-indian-entrepreneur.jpg",
        alt: "Woman entrepreneur representing regional diversity",
        className: "h-56",
    },
];

const audience = [
    {
        number: "01",
        title: "Aspiring Entrepreneurs",
        description:
            "Women who have a business idea and are ready to take their first steps towards entrepreneurship.",
    },
    {
        number: "02",
        title: "Home-Based Business Owners",
        description:
            "Women running businesses from home who want greater visibility, connections and growth opportunities.",
    },
    {
        number: "03",
        title: "Freelancers & Creators",
        description:
            "Independent professionals, service providers and creative women looking to expand their network.",
    },
    {
        number: "04",
        title: "Established Business Owners",
        description:
            "Women who want to build partnerships, showcase their brands and connect with other entrepreneurs.",
    },
];

const values = [
    {
        number: "01",
        title: "Collaboration",
        description:
            "Building meaningful relationships and finding opportunities to work together.",
    },
    {
        number: "02",
        title: "Learning",
        description:
            "Sharing knowledge, developing skills and learning from business experiences.",
    },
    {
        number: "03",
        title: "Empowerment",
        description:
            "Encouraging women to believe in their ideas and pursue their business goals.",
    },
    {
        number: "04",
        title: "Inclusivity",
        description:
            "Welcoming women from different cultures, communities and backgrounds.",
    },
];

const communityJourney = [
    {
        number: "01",
        title: "Connect",
        description:
            "Meet other women entrepreneurs, introduce your business and build professional relationships.",
    },
    {
        number: "02",
        title: "Collaborate",
        description:
            "Exchange ideas, explore partnerships and discover ways to support one another.",
    },
    {
        number: "03",
        title: "Grow",
        description:
            "Showcase your work, learn new skills and discover opportunities to develop your business.",
    },
];

export default function AboutPage() {
    return (
        <>
            <Navbar />

            <main className="overflow-hidden bg-[#fffaf7] text-[#292326]">

                {/* ABOUT HERO */}
                <section className="relative overflow-hidden bg-[#542642] px-6 py-20 text-white md:py-28">
                    <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
                    <div className="absolute -bottom-36 -left-24 h-80 w-80 rounded-full border border-white/10" />

                    <div className="relative mx-auto max-w-7xl">
                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#e8bfd2]">
                            Discover Women Business Club
                        </p>

                        <div className="mt-6 grid items-end gap-8 md:grid-cols-2">
                            <h1 className="max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl md:text-6xl">
                                A Community Built Around
                                <span className="mt-2 block font-serif italic text-[#edc2d5]">
                                    Women in Business.
                                </span>
                            </h1>

                            <div className="max-w-xl">
                                <p className="text-base leading-8 text-white/75">
                                    We bring women entrepreneurs, business owners, creators and
                                    professionals together to build connections, exchange ideas
                                    and discover opportunities to grow.
                                </p>

                                <Link
                                    href="/register"
                                    className="mt-7 inline-flex rounded-full bg-white px-7 py-4 text-sm font-semibold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f8eaf0]"
                                >
                                    Become a Member →
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* OUR STORY */}
                <section className="mx-auto max-w-7xl px-6 py-20 md:py-28 lg:px-10">
                    <div className="grid items-center gap-14 lg:grid-cols-2">

                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                Our Story
                            </p>

                            <h2 className="mt-5 text-3xl font-semibold leading-tight text-[#542642] sm:text-4xl">
                                Every Business Journey Deserves a Community.
                            </h2>

                            <p className="mt-6 leading-8 text-[#78636e]">
                                Starting and growing a business is a journey filled with
                                ideas, hard work, decisions and new possibilities. Having
                                the right people around you can make that journey more
                                meaningful.
                            </p>

                            <p className="mt-5 leading-8 text-[#78636e]">
                                Women Business Club brings women together in a supportive
                                business community where they can introduce their work,
                                exchange knowledge, build relationships and explore
                                opportunities.
                            </p>

                            <p className="mt-5 leading-8 text-[#78636e]">
                                Whether someone is taking their first entrepreneurial step
                                or developing an established business, the aim is to create
                                a space where women can learn from one another and move
                                forward together.
                            </p>

                            <div className="mt-8 border-l-4 border-[#a4517c] pl-5">
                                <p className="font-serif text-2xl italic leading-relaxed text-[#7c365d]">
                                    Come Together, Grow Together.
                                </p>
                            </div>
                        </div>

                        {/* EDITORIAL PHOTO COLLAGE */}
                        <div className="relative">
                            <div className="absolute -inset-4 rotate-2 rounded-[2rem] bg-[#f1dfe7]" />

                            <div className="relative grid grid-cols-2 items-center gap-3 rounded-[2rem] bg-white p-3 shadow-xl">
                                {communityImages.map((image, index) => (
                                    <div
                                        key={image.src}
                                        className={`overflow-hidden rounded-2xl bg-[#f5e8ee] ${index % 2 === 0 ? "mt-5" : "mb-5"
                                            }`}
                                    >
                                        <img
                                            src={image.src}
                                            alt={image.alt}
                                            loading="lazy"
                                            style={
                                                image.objectPosition
                                                    ? { objectPosition: image.objectPosition }
                                                    : undefined
                                            }
                                            className={`${image.className} w-full object-cover transition duration-500 hover:scale-105`}
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="absolute -bottom-7 left-1/2 w-[85%] -translate-x-1/2 rounded-2xl bg-[#7c365d] px-5 py-4 text-center text-white shadow-xl">
                                <p className="text-sm font-semibold">
                                    Different Journeys. Shared Ambitions.
                                </p>
                                <p className="mt-1 text-xs text-white/75">
                                    One supportive business community.
                                </p>
                            </div>
                        </div>

                    </div>
                </section>

                {/* WHO WE ARE */}
                <section className="bg-white px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-7xl">

                        <div className="max-w-3xl">
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                Who We Are
                            </p>

                            <h2 className="mt-5 text-3xl font-semibold leading-tight text-[#542642] sm:text-4xl">
                                A Place for Women with Ideas, Ambitions and Businesses.
                            </h2>

                            <p className="mt-5 leading-8 text-[#78636e]">
                                Women Business Club is a community for women who want to
                                start, develop or expand their businesses. We aim to bring
                                together different skills, experiences and perspectives
                                through networking, learning and business opportunities.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {audience.map((item) => (
                                <article
                                    key={item.number}
                                    className="rounded-3xl border border-[#f0dfe7] bg-[#fffafc] p-7 transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                                >
                                    <span className="font-serif text-4xl italic text-[#d5a2ba]">
                                        {item.number}
                                    </span>

                                    <h3 className="mt-7 text-xl font-semibold leading-snug text-[#542642]">
                                        {item.title}
                                    </h3>

                                    <p className="mt-4 text-sm leading-7 text-[#796a71]">
                                        {item.description}
                                    </p>
                                </article>
                            ))}
                        </div>

                    </div>
                </section>

                {/* WHY WBC */}
                <section className="bg-[#f8f1f4] px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-7xl">

                        <div className="mx-auto max-w-2xl text-center">
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                Why Women Business Club
                            </p>

                            <h2 className="mt-4 text-3xl font-semibold text-[#542642] sm:text-4xl">
                                Because Growth Is Better Together.
                            </h2>

                            <p className="mt-5 leading-7 text-[#78636e]">
                                A business community can create opportunities to meet
                                people, learn from experiences and make your work visible.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-7 md:grid-cols-3">
                            <article className="rounded-3xl bg-white p-8 shadow-sm transition hover:-translate-y-2 hover:shadow-xl">
                                <p className="text-xs font-bold tracking-widest text-[#a4517c]">
                                    COMMUNITY
                                </p>
                                <h3 className="mt-5 text-2xl font-semibold text-[#542642]">
                                    Meaningful Connections
                                </h3>
                                <p className="mt-4 leading-7 text-[#78636e]">
                                    Meet women with different business experiences, share
                                    ideas and build relationships that can support your journey.
                                </p>
                            </article>

                            <article className="rounded-3xl bg-white p-8 shadow-sm transition hover:-translate-y-2 hover:shadow-xl">
                                <p className="text-xs font-bold tracking-widest text-[#a4517c]">
                                    OPPORTUNITIES
                                </p>
                                <h3 className="mt-5 text-2xl font-semibold text-[#542642]">
                                    Learn & Collaborate
                                </h3>
                                <p className="mt-4 leading-7 text-[#78636e]">
                                    Take part in networking meetups, workshops and activities
                                    designed to encourage learning and collaboration.
                                </p>
                            </article>

                            <article className="rounded-3xl bg-white p-8 shadow-sm transition hover:-translate-y-2 hover:shadow-xl">
                                <p className="text-xs font-bold tracking-widest text-[#a4517c]">
                                    VISIBILITY
                                </p>
                                <h3 className="mt-5 text-2xl font-semibold text-[#542642]">
                                    Showcase Your Business
                                </h3>
                                <p className="mt-4 leading-7 text-[#78636e]">
                                    Introduce your products and services, discover new audiences
                                    and help more people learn about your business.
                                </p>
                            </article>
                        </div>

                    </div>
                </section>

                {/* MISSION AND VISION */}
                <section className="bg-white px-6 py-20 md:py-28">
                    <div className="mx-auto max-w-7xl">

                        <div className="mb-12">
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                Our Purpose
                            </p>

                            <h2 className="mt-4 text-3xl font-semibold text-[#542642] sm:text-4xl">
                                Mission & Vision
                            </h2>
                        </div>

                        <div className="grid gap-8 md:grid-cols-2">

                            <article className="rounded-[2rem] bg-[#542642] p-9 text-white shadow-xl md:p-12">
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e8bfd2]">
                                    Our Mission
                                </p>

                                <h3 className="mt-6 text-3xl font-semibold">
                                    Creating a Supportive Space for Growth.
                                </h3>

                                <p className="mt-6 leading-8 text-white/75">
                                    To create a supportive platform where women entrepreneurs
                                    can build connections, improve their business skills,
                                    showcase their work and discover new opportunities.
                                </p>
                            </article>

                            <article className="rounded-[2rem] border border-[#ead9e2] bg-[#fff8fb] p-9 shadow-sm md:p-12">
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a4517c]">
                                    Our Vision
                                </p>

                                <h3 className="mt-6 text-3xl font-semibold text-[#542642]">
                                    A Stronger Community of Women in Business.
                                </h3>

                                <p className="mt-6 leading-8 text-[#78636e]">
                                    To build an inclusive business community where women
                                    support one another, celebrate achievements and pursue
                                    their entrepreneurial ambitions with confidence.
                                </p>
                            </article>

                        </div>
                    </div>
                </section>

                {/* CORE VALUES */}
                <section className="bg-[#fff7fa] px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-7xl">

                        <div className="max-w-2xl">
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                What We Believe In
                            </p>

                            <h2 className="mt-4 text-3xl font-semibold text-[#542642] sm:text-4xl">
                                Our Core Values
                            </h2>

                            <p className="mt-5 leading-7 text-[#78636e]">
                                The principles that guide our community and shape the way
                                we connect, learn and grow together.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {values.map((value) => (
                                <article
                                    key={value.number}
                                    className="rounded-3xl border border-[#f0dfe7] bg-white p-7 transition hover:-translate-y-2 hover:shadow-xl"
                                >
                                    <span className="font-serif text-4xl italic text-[#d5a2ba]">
                                        {value.number}
                                    </span>

                                    <h3 className="mt-7 text-xl font-semibold text-[#542642]">
                                        {value.title}
                                    </h3>

                                    <p className="mt-4 text-sm leading-7 text-[#78636e]">
                                        {value.description}
                                    </p>
                                </article>
                            ))}
                        </div>

                    </div>
                </section>

                {/* HOW THE COMMUNITY WORKS */}
                <section className="bg-white px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-7xl">

                        <div className="mx-auto max-w-2xl text-center">
                            <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                                Be Part of Something Bigger
                            </p>

                            <h2 className="mt-4 text-3xl font-semibold text-[#542642] sm:text-4xl">
                                Your Community Journey
                            </h2>

                            <p className="mt-5 leading-7 text-[#78636e]">
                                Discover how connecting with the community can support
                                different stages of your business journey.
                            </p>
                        </div>

                        <div className="mt-14 grid gap-7 md:grid-cols-3">
                            {communityJourney.map((step) => (
                                <article
                                    key={step.number}
                                    className="relative rounded-3xl border border-[#f0dfe7] bg-[#fffafc] p-9"
                                >
                                    <span className="font-serif text-5xl italic text-[#d5a2ba]">
                                        {step.number}
                                    </span>

                                    <h3 className="mt-7 text-2xl font-semibold text-[#542642]">
                                        {step.title}
                                    </h3>

                                    <p className="mt-4 leading-7 text-[#78636e]">
                                        {step.description}
                                    </p>
                                </article>
                            ))}
                        </div>

                    </div>
                </section>

                {/* INCLUSIVE COMMUNITY */}
                <section className="bg-[#f8f1f4] px-6 py-16 md:py-20">
                    <div className="mx-auto max-w-5xl text-center">

                        <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#a4517c]">
                            One Community, Every Woman Welcome
                        </p>

                        <h2 className="mt-5 text-3xl font-semibold leading-tight text-[#542642] sm:text-4xl">
                            Different Backgrounds. Different Ideas. Shared Ambitions.
                        </h2>

                        <p className="mx-auto mt-6 max-w-3xl leading-8 text-[#78636e]">
                            We value the different cultures, experiences and perspectives
                            women bring to the business community. Our aim is to create
                            an environment where women can connect with mutual respect,
                            share opportunities and support one another.
                        </p>

                    </div>
                </section>

                {/* FINAL CTA */}
                <section className="px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-5xl rounded-[2rem] bg-gradient-to-r from-[#542642] to-[#8b4565] px-7 py-14 text-center text-white shadow-xl md:px-16 md:py-16">

                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f5dce8]">
                            Your Next Chapter Starts Here
                        </p>

                        <h2 className="mt-5 text-3xl font-semibold md:text-4xl">
                            Be Part of a Community That Believes in Your Growth.
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#f5dce8]">
                            Connect with women entrepreneurs, share your ideas,
                            showcase your business and discover new possibilities.
                        </p>

                        <Link
                            href="/register"
                            className="mt-8 inline-flex rounded-full bg-white px-8 py-4 font-bold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f5e8ee]"
                        >
                            Join Women Business Club →
                        </Link>

                    </div>
                </section>

            </main>

            <Footer />
        </>
    );
}

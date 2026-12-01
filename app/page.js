
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

const membershipPlans = [
  {
    name: "Starter",
    price: "999",
    description: "A great starting point for your business journey.",
    features: [
      "One-year membership",
      "WhatsApp community access",
      "Basic business directory listing",
      "Member meetup pricing",
    ],
  },
  {
    name: "Growth",
    price: "1,999",
    description: "More visibility and opportunities to grow.",
    features: [
      "Everything in Starter",
      "Featured directory listing",
      "One complimentary meetup",
      "Social media business shoutout",
      "Exclusive resource library",
    ],
    popular: true,
  },
  {
    name: "Premium",
    price: "3,999",
    description: "Enhanced opportunities and business support.",
    features: [
      "Everything in Growth",
      "Three complimentary meetups",
      "Priority exhibition stall",
      "Mentorship session",
      "Business spotlight feature",
    ],
  },
];

const benefits = [
  {
    number: "01",
    title: "Connect",
    description:
      "Meet ambitious women entrepreneurs, build relationships and become part of a supportive business community.",
  },
  {
    number: "02",
    title: "Collaborate",
    description:
      "Find business partners, share ideas, discover opportunities and work together to achieve more.",
  },
  {
    number: "03",
    title: "Create",
    description:
      "Showcase your products, promote your services and turn your business ideas into reality.",
  },
];

const culturalEntrepreneurs = [
  {
    title: "Muslim Women Entrepreneurs",
    subtitle: "Hijab-wearing businesswomen",
    description:
      "Recognising women building businesses while bringing their own experiences, ideas and perspectives to the community.",
    image: "/images/indian-women/muslim-entrepreneur.jpg",
    alt: "Indian woman entrepreneur wearing a hijab in a professional business setting",
  },
  {
    title: "Hindu Women Entrepreneurs",
    subtitle: "Traditional Indian styling",
    description:
      "Celebrating women from Hindu communities who are building brands, leading teams and creating opportunities.",
    image: "/images/indian-women/hindu-entrepreneur.jpg",
    alt: "Indian woman entrepreneur in traditional Indian attire in a workplace",
  },
  {
    title: "Maharashtrian Entrepreneurs",
    subtitle: "Maharashtrian cultural representation",
    description:
      "Showcasing the energy and enterprise of women entrepreneurs from Maharashtra and its diverse communities.",
    image: "/images/indian-women/maharashtrian-entrepreneur.jpg",
    alt: "Maharashtrian woman entrepreneur in traditional attire at work",
  },
  {
    title: "South Indian Entrepreneurs",
    subtitle: "South Indian cultural representation",
    description:
      "Highlighting women whose businesses, creativity and leadership contribute to India's growing economy.",
    image: "/images/indian-women/south-indian-entrepreneur.jpg",
    alt: "South Indian woman entrepreneur in traditional attire in a professional setting",
  },
];

const businessCategories = [
  "Food & Beverages",
  "Fashion & Boutique",
  "Beauty & Wellness",
  "Jewellery & Accessories",
  "Arts & Crafts",
  "Digital Services",
];

const events = [
  {
    type: "Networking",
    title: "Business Networking Meetups",
    description:
      "Meet fellow entrepreneurs, introduce your business and build meaningful connections.",
  },
  {
    type: "Learning",
    title: "Business Learning Workshops",
    description:
      "Learn practical skills, exchange knowledge and get guidance from experienced professionals.",
  },
  {
    type: "Showcase",
    title: "Women Entrepreneurs Exhibitions",
    description:
      "Showcase your products and services and connect with potential customers.",
  },
];

const blogPosts = [
  {
    category: "Leadership",
    title: "Top Leadership Lessons for Women Entrepreneurs",
    description:
      "Explore practical ways to build confidence, lead teams and make informed business decisions.",
    image: "/images/wbc/leadership.jpg",
    href: "/resources",
  },
  {
    category: "Business Growth",
    title: "Build a Brand That Customers Remember",
    description:
      "Discover how a clear identity, consistent communication and customer trust help a business grow.",
    image: "/images/wbc/brand-building.jpg",
    href: "/resources",
  },
  {
    category: "India Made Proud",
    title: "Women-Led Businesses Making a Difference",
    description:
      "Celebrate the ideas, hard work and achievements of women entrepreneurs across India.",
    image: "/images/wbc/india-made-proud.jpg",
    href: "/success-stories",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#fffaf7] text-[#292326]">
      <Navbar />

      {/* HERO SECTION - ORIGINAL VIDEO PRESERVED */}
      <section className="relative">
        <div className="absolute -left-32 top-0 h-80 w-80 rounded-full bg-[#f5dce7] opacity-60 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#f7e8d8] opacity-60 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:px-10 lg:py-24">
          <div>
            <span className="inline-flex rounded-full border border-[#e9cbd9] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#91486e]">
              A Community Built for Women
            </span>

            <h1 className="mt-7 text-5xl font-semibold leading-[1.12] tracking-tight text-[#49283b] sm:text-6xl lg:text-7xl">
              Come Together,
              <br />
              <span className="font-serif italic text-[#a4517c]">
                Grow Together.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#76656d] sm:text-lg">
              A supportive community where women entrepreneurs from different
              cultures and backgrounds connect, collaborate, showcase their
              businesses and grow together. Your journey deserves the right
              community.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="rounded-full bg-[#7c365d] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#7c365d]/20 transition hover:-translate-y-1 hover:bg-[#602746]"
              >
                Join Our Community →
              </Link>

              <a
                href="#about"
                className="rounded-full border border-[#d9bdcb] bg-white px-8 py-4 text-sm font-semibold text-[#713653] transition hover:bg-[#fbf0f5]"
              >
                Discover More
              </a>
            </div>

            <div className="mt-12 border-t border-[#eadde3] pt-7">
              <p className="font-serif text-2xl italic text-[#7c365d]">
                Connect. Collaborate. Create.
              </p>
              <p className="mt-2 text-sm text-[#796a71]">
                Empowering women entrepreneurs across India.
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-[#d9a9bf]" />
            <div className="absolute -bottom-5 -left-5 h-28 w-28 rounded-full border border-[#d9a9bf]" />

            <div className="relative overflow-hidden rounded-[2rem] bg-[#ead5df] p-3 shadow-2xl shadow-[#7c365d]/15">
              <video
                src="/videos/hero-meeting.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="Women entrepreneurs having a business meeting"
                className="h-[420px] w-full rounded-[1.5rem] object-cover sm:h-[510px]"
              />

              <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/60 bg-white/90 p-5 shadow-xl backdrop-blur-md">
                <p className="font-serif text-2xl italic text-[#542642]">
                  Your Dreams Matter.
                </p>
                <p className="mt-1 text-sm text-[#796a71]">
                  Build your business with a community that supports you.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION - ORIGINAL VIDEO PRESERVED */}
      <section id="about" className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:px-10">
          <div className="relative">
            <video
              src="/videos/women-team.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Women working together"
              className="h-[390px] w-full rounded-[2rem] object-cover shadow-xl"
            />

            <div className="absolute -bottom-5 right-5 rounded-2xl bg-[#7c365d] px-6 py-5 text-white shadow-xl sm:-right-5">
              <p className="font-serif text-2xl italic">Grow Together</p>
              <p className="mt-1 text-xs text-white/75">
                Stronger as a community
              </p>
            </div>
          </div>

          <div className="pt-5">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
              Who We Are
            </p>

            <h2 className="mt-5 text-4xl font-semibold leading-tight text-[#49283b] sm:text-5xl">
              More Than a Club.
              <br />
              A Community of Possibilities.
            </h2>

            <p className="mt-6 text-base leading-8 text-[#76656d]">
              Women Business Club is a community designed to support women
              entrepreneurs, small business owners, creators and professionals.
            </p>

            <p className="mt-4 text-base leading-8 text-[#76656d]">
              Whether you are starting a home-based business or growing an
              established brand, find the connections, knowledge and
              opportunities that can help you take your next step.
            </p>

            <Link
              href="/about"
              className="mt-8 inline-flex rounded-full border border-[#7c365d] px-7 py-3 font-semibold text-[#7c365d] transition hover:bg-[#7c365d] hover:text-white"
            >
              Learn More About Us →
            </Link>
          </div>
        </div>
      </section>

      {/* CONNECT, COLLABORATE, CREATE */}
      <section id="benefits" className="bg-[#fbf3f6] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
              The WBC Experience
            </p>
            <h2 className="mt-4 text-4xl font-semibold text-[#49283b] sm:text-5xl">
              Together, We Can Do More
            </h2>
            <p className="mt-5 leading-7 text-[#76656d]">
              A community that brings women, ideas and opportunities together.
            </p>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {benefits.map((benefit) => (
              <article
                key={benefit.number}
                className="rounded-3xl border border-[#f0dfe7] bg-white p-9 transition duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#7c365d]/10"
              >
                <span className="font-serif text-4xl italic text-[#d5a2ba]">
                  {benefit.number}
                </span>
                <h3 className="mt-7 text-2xl font-semibold text-[#542642]">
                  {benefit.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#796a71]">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CULTURAL REPRESENTATION - CLIENT REQUIREMENT */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
              One Community, Many Cultures
            </p>
            <h2 className="mt-4 text-4xl font-semibold text-[#49283b] sm:text-5xl">
              Celebrating the Diversity of Indian Women Entrepreneurs
            </h2>
            <p className="mt-5 leading-7 text-[#76656d]">
              Women from different cultural, religious and regional backgrounds
              bring unique ideas, skills and experiences. Women Business Club
              welcomes every entrepreneur and celebrates that diversity.
            </p>
          </div>

          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {culturalEntrepreneurs.map((person) => (
              <article
                key={person.title}
                className="group overflow-hidden rounded-3xl border border-[#f0dfe7] bg-[#fffafc] transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="overflow-hidden bg-[#f3e4eb]">
                  <img
                    src={person.image}
                    alt={person.alt}
                    loading="lazy"
                    className="h-[300px] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
                    {person.subtitle}
                  </p>
                  <h3 className="mt-3 text-xl font-semibold text-[#542642]">
                    {person.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#796a71]">
                    {person.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MEMBERSHIP */}
      <section id="membership" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
              Become a Member
            </p>
            <h2 className="mt-4 text-4xl font-semibold text-[#49283b] sm:text-5xl">
              Find Your Membership
            </h2>
            <p className="mt-5 leading-7 text-[#76656d]">
              Choose the membership that fits your business journey.
            </p>
          </div>

          <div className="mt-14 grid items-stretch gap-7 lg:grid-cols-3">
            {membershipPlans.map((plan) => (
              <article
                key={plan.name}
                className={`relative flex flex-col rounded-3xl border p-8 transition duration-300 hover:-translate-y-2 ${
                  plan.popular
                    ? "border-[#7c365d] bg-[#7c365d] text-white shadow-2xl shadow-[#7c365d]/20"
                    : "border-[#eee1e7] bg-[#fffafc] text-[#49283b] hover:shadow-xl"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#e9c3d5] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#542642]">
                    Most Popular
                  </span>
                )}

                <h3 className="text-2xl font-semibold">{plan.name}</h3>
                <p
                  className={`mt-3 min-h-12 text-sm leading-6 ${
                    plan.popular ? "text-white/75" : "text-[#84727b]"
                  }`}
                >
                  {plan.description}
                </p>

                <div className="mt-7 flex items-baseline gap-1">
                  <span className="text-2xl font-medium">₹</span>
                  <span className="text-5xl font-semibold tracking-tight">
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm ${
                      plan.popular ? "text-white/70" : "text-[#84727b]"
                    }`}
                  >
                    / year
                  </span>
                </div>

                <div
                  className={`my-8 border-t ${
                    plan.popular ? "border-white/20" : "border-[#eadde3]"
                  }`}
                />

                <p className="text-xs font-bold uppercase tracking-widest">
                  What's Included
                </p>
                <ul className="mt-5 flex-1 space-y-4">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3 text-sm">
                      <span className="font-bold text-[#dba6c0]">✓</span>
                      <span
                        className={
                          plan.popular ? "text-white/85" : "text-[#76656d]"
                        }
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className={`mt-9 block rounded-full px-6 py-4 text-center text-sm font-semibold transition ${
                    plan.popular
                      ? "bg-white text-[#713653] hover:bg-[#f8eaf0]"
                      : "bg-[#7c365d] text-white hover:bg-[#602746]"
                  }`}
                >
                  Choose {plan.name} →
                </Link>
              </article>
            ))}
          </div>

          <p className="mt-7 text-center text-xs leading-6 text-[#93828a]">
            Proposed membership prices. Final prices and benefits are subject
            to club approval.
          </p>
        </div>
      </section>

      {/* EVENTS */}
      <section id="events" className="bg-[#fbf3f6] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
                Learn. Meet. Celebrate.
              </p>
              <h2 className="mt-4 text-4xl font-semibold text-[#49283b] sm:text-5xl">
                Events & Meetups
              </h2>
              <p className="mt-4 max-w-xl leading-7 text-[#76656d]">
                Discover opportunities to network, learn new skills and
                showcase your business.
              </p>
            </div>

            <Link
              href="/events"
              className="inline-flex w-fit rounded-full border border-[#7c365d] px-6 py-3 text-sm font-semibold text-[#7c365d] transition hover:bg-[#7c365d] hover:text-white"
            >
              Explore Events →
            </Link>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.title}
                className="rounded-3xl border border-[#f0dfe7] bg-white p-8 transition hover:-translate-y-1 hover:shadow-xl"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
                  {event.type}
                </p>
                <h3 className="mt-4 text-xl font-semibold text-[#542642]">
                  {event.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#796a71]">
                  {event.description}
                </p>
                <Link
                  href="/events"
                  className="mt-7 inline-block text-sm font-semibold text-[#7c365d] hover:underline"
                >
                  Discover More →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BUSINESS DIRECTORY */}
      <section id="directory" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
              Discover Women-Owned Businesses
            </p>
            <h2 className="mt-4 text-4xl font-semibold text-[#49283b] sm:text-5xl">
              Explore Our Business Community
            </h2>
            <p className="mt-5 leading-7 text-[#76656d]">
              From handmade creations to professional services, discover
              different business categories in our community.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {businessCategories.map((category, index) => (
              <div
                key={category}
                className="rounded-2xl border border-[#f0dfe7] bg-[#fffafc] p-5 text-center transition hover:-translate-y-1 hover:border-[#d9a9bf] hover:shadow-lg"
              >
                <span className="font-serif text-3xl italic text-[#d5a2ba]">
                  0{index + 1}
                </span>
                <h3 className="mt-4 text-sm font-semibold text-[#542642]">
                  {category}
                </h3>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/directory"
              className="inline-flex rounded-full bg-[#7c365d] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#602746]"
            >
              Explore Business Directory →
            </Link>
          </div>
        </div>
      </section>

      {/* COMMUNITY VIDEO SECTION - ORIGINAL VIDEO PRESERVED */}
      <section className="bg-[#f8eaf0] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:px-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
              Your Ideas. Your Business. Your Story.
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-tight text-[#49283b] sm:text-5xl">
              Every Woman Has a Story Worth Sharing.
            </h2>
            <p className="mt-6 leading-8 text-[#76656d]">
              Every business starts with an idea. Our community aims to give
              women entrepreneurs a platform to showcase their journey,
              celebrate achievements and inspire one another.
            </p>
            <Link
              href="/success-stories"
              className="mt-8 inline-flex rounded-full bg-[#7c365d] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#602746]"
            >
              Explore Success Stories →
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-[#ead5df] shadow-xl">
            <video
              src="/videos/collaboration.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Women entrepreneurs collaborating"
              className="h-[390px] w-full object-cover sm:h-[540px]"
            />
          </div>
        </div>
      </section>

      {/* INDIA MADE PROUD */}
      <section className="bg-[#542642] py-20 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:px-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#e8bfd2]">
              Made in India. Built with Passion.
            </p>
            <h2 className="mt-5 font-serif text-5xl italic leading-tight sm:text-6xl">
              India Made Proud.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/75">
              From homegrown brands to ambitious startups, Indian women are
              creating products, services and businesses that make a
              difference. We want to celebrate their journeys and give their
              work the visibility it deserves.
            </p>
            <Link
              href="/success-stories"
              className="mt-8 inline-flex rounded-full bg-white px-8 py-4 text-sm font-semibold text-[#542642] transition hover:bg-[#f8eaf0]"
            >
              Explore Success Stories →
            </Link>
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-white/20">
            <img
              src="/images/indian-women/maharashtrian-entrepreneur.jpg"
              alt="Indian woman entrepreneur representing a homegrown business"
              loading="lazy"
              className="h-[380px] w-full object-cover sm:h-[450px]"
            />
          </div>
        </div>
      </section>

      {/* POST OF THE DAY */}
      <section className="bg-[#fbf3f6] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:px-10">
          <div className="overflow-hidden rounded-[2rem]">
            <img
              src="/images/indian-women/south-indian-entrepreneur.jpg"
              alt="Indian woman entrepreneur"
              loading="lazy"
              className="h-[360px] w-full object-cover sm:h-[440px]"
            />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
              A Little Inspiration Every Day
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-tight text-[#49283b] sm:text-5xl">
              Post of the Day
            </h2>
            <p className="mt-6 text-lg leading-8 text-[#7c365d]">
              “Your business journey does not have to be a journey you take
              alone.”
            </p>
            <p className="mt-5 leading-8 text-[#76656d]">
              Find inspiration, practical business ideas and encouragement
              from a community that believes in women supporting women.
            </p>
            <Link
              href="/resources"
              className="mt-8 inline-flex rounded-full bg-[#7c365d] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#602746]"
            >
              Read More →
            </Link>
          </div>
        </div>
      </section>

      {/* BLOG AND RESOURCES - ORIGINAL WORKSHOP VIDEO PRESERVED */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
                Knowledge & Growth
              </p>
              <h2 className="mt-4 text-4xl font-semibold text-[#49283b] sm:text-5xl">
                Ideas That Move Businesses Forward
              </h2>
              <p className="mt-4 max-w-2xl leading-7 text-[#76656d]">
                Read useful articles, discover business insights and learn
                from stories that inspire action.
              </p>
            </div>
            <Link
              href="/resources"
              className="inline-flex w-fit rounded-full border border-[#7c365d] px-6 py-3 text-sm font-semibold text-[#7c365d] transition hover:bg-[#7c365d] hover:text-white"
            >
              View All Resources →
            </Link>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {blogPosts.map((post, index) => (
              <article
                key={post.title}
                className="overflow-hidden rounded-3xl border border-[#f0dfe7] bg-[#fffafc] transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="h-2 bg-[#7c365d]" />
                <div className="p-7">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
                    {post.category}
                  </p>
                  <h3 className="mt-3 text-xl font-semibold leading-snug text-[#542642]">
                    {post.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-[#796a71]">
                    {post.description}
                  </p>
                  <Link
                    href={post.href}
                    className="mt-6 inline-block text-sm font-semibold text-[#7c365d] hover:underline"
                  >
                    Read Article →
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-2">
            <div className="overflow-hidden rounded-3xl bg-[#542642] text-white">
              <img
                src="/images/indian-women/muslim-entrepreneur.jpg"
                alt="Woman entrepreneur at work"
                loading="lazy"
                className="h-56 w-full object-cover"
              />
              <div className="p-8">
                <p className="text-xs font-bold uppercase tracking-widest text-[#e8bfd2]">
                  Moments That Matter
                </p>
                <h3 className="mt-3 text-3xl font-semibold">
                  Community Gallery
                </h3>
                <p className="mt-4 text-sm leading-7 text-white/75">
                  Explore photos and memorable moments from our community
                  activities and events.
                </p>
                <Link
                  href="/gallery"
                  className="mt-7 inline-block rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#542642] transition hover:bg-[#f8eaf0]"
                >
                  View Gallery →
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl bg-[#f8eaf0]">
              <video
                src="/videos/workshop.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="Business learning and workshop"
                className="h-56 w-full object-cover"
              />
              <div className="p-8">
                <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
                  Knowledge & Growth
                </p>
                <h3 className="mt-3 text-3xl font-semibold text-[#49283b]">
                  Workshops & Resources
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#76656d]">
                  Discover helpful business tips, learning resources and
                  practical ideas to support your entrepreneurial journey.
                </p>
                <Link
                  href="/resources"
                  className="mt-7 inline-block rounded-full bg-[#7c365d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#602746]"
                >
                  Explore Resources →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SPONSORS */}
      <section className="border-y border-[#f0dfe7] bg-[#fffafc] py-16">
        <div className="mx-auto max-w-7xl px-6 text-center lg:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a4517c]">
            Growing Together
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-[#49283b] sm:text-4xl">
            Sponsors & Partners
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#76656d]">
            We welcome organisations and brands that believe in supporting
            women entrepreneurs and building stronger business communities.
          </p>
          <Link
            href="/contact"
            className="mt-7 inline-flex rounded-full border border-[#7c365d] px-7 py-3 text-sm font-semibold text-[#7c365d] transition hover:bg-[#7c365d] hover:text-white"
          >
            Become a Partner →
          </Link>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#542642] px-6 py-20 text-center text-white sm:py-28">
        <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#e8bfd2]">
            Your Next Chapter Starts Here
          </p>
          <h2 className="mt-5 font-serif text-4xl italic leading-tight sm:text-6xl">
            Your Growth. Your Community. Your Future.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            Connect with women who believe in your ideas, celebrate your
            achievements and want to see your business succeed.
          </p>
          <Link
            href="/register"
            className="mt-9 inline-flex rounded-full bg-white px-9 py-4 text-sm font-semibold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f8eaf0]"
          >
            Become a Member →
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}

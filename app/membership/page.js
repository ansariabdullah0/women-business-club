
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const plans = [
    {
        name: "Starter",
        price: "999",
        description: "A great starting point for your business journey.",
        subtitle: "Start your journey",
        features: [
            "One-year membership",
            "WhatsApp community access",
            "Business directory listing",
            "Member meetup pricing",
        ],
    },
    {
        name: "Growth",
        price: "1,999",
        description: "For entrepreneurs ready to grow their network.",
        subtitle: "Grow your network",
        popular: true,
        features: [
            "Everything in Starter",
            "Featured directory listing",
            "One complimentary meetup",
            "Social media business shoutout",
            "Resource library access",
        ],
    },
    {
        name: "Premium",
        price: "3,999",
        description: "More opportunities to showcase and grow your business.",
        subtitle: "Expand your opportunities",
        features: [
            "Everything in Growth",
            "Three complimentary meetups",
            "Priority exhibition stall access",
            "Mentorship opportunities",
            "Business spotlight",
        ],
    },
];

const comparison = [
    { feature: "One-year membership", starter: true, growth: true, premium: true },
    { feature: "WhatsApp community access", starter: true, growth: true, premium: true },
    { feature: "Business directory listing", starter: "Basic", growth: "Featured", premium: "Featured" },
    { feature: "Member meetup pricing", starter: true, growth: true, premium: true },
    { feature: "Complimentary meetups", starter: "—", growth: "1", premium: "3" },
    { feature: "Social media shoutout", starter: false, growth: true, premium: true },
    { feature: "Resource library", starter: false, growth: true, premium: true },
    { feature: "Priority exhibition stall", starter: false, growth: false, premium: true },
    { feature: "Mentorship opportunities", starter: false, growth: false, premium: true },
    { feature: "Business spotlight", starter: false, growth: false, premium: true },
];

const faqs = [
    {
        question: "How long is the membership valid?",
        answer: "Each membership plan is valid for one year.",
    },
    {
        question: "Can I upgrade my membership later?",
        answer: "Membership upgrade options can be provided by the club. Please contact the team for assistance.",
    },
    {
        question: "How do I join the WhatsApp community?",
        answer: "WhatsApp community access is included in the membership benefits. Access details will be shared after membership activation.",
    },
    {
        question: "Are the membership fees refundable?",
        answer: "Please review the club's Refund and Cancellation Policy before making a membership payment.",
    },
];

function FeatureValue({ value }) {
    if (value === true) {
        return <span className="font-bold text-[#8b4565]">✓</span>;
    }

    if (value === false) {
        return <span className="text-[#c4b4bc]">—</span>;
    }

    return <span className="text-sm font-medium text-[#542642]">{value}</span>;
}

function MembershipPage() {
    return (
        <>
            <Navbar />

            <main className="overflow-hidden bg-[#fffaf7]">
                {/* Hero Section */}
                <section className="relative bg-[#f8eaf0] px-6 py-24 text-center md:py-32">
                    <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-[#e9c5d5] opacity-40 blur-3xl" />
                    <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-white opacity-60 blur-3xl" />

                    <div className="relative mx-auto max-w-4xl">
                        <span className="inline-block rounded-full border border-[#dcb4c6] bg-white/70 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#9b4774]">
                            Membership Plans
                        </span>

                        <h1 className="mt-7 text-4xl font-bold leading-tight text-[#542642] md:text-6xl">
                            Choose Your
                            <span className="block text-[#a34f75]">
                                Growth Journey
                            </span>
                        </h1>

                        <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-[#78636e] md:text-lg">
                            Become a part of a supportive community that helps
                            women entrepreneurs connect, learn, showcase their
                            businesses and grow together.
                        </p>

                        <a
                            href="#plans"
                            className="mt-9 inline-block rounded-full bg-[#8b4565] px-8 py-4 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#713650]"
                        >
                            Explore Membership Plans ↓
                        </a>
                    </div>
                </section>

                {/* Membership Plans */}
                <section id="plans" className="mx-auto max-w-7xl px-6 py-20 lg:px-10 md:py-28">
                    <div className="text-center">
                        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#9b4774]">
                            Find Your Membership
                        </p>

                        <h2 className="mt-4 text-3xl font-bold text-[#542642] md:text-4xl">
                            Membership That Grows With You
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl leading-7 text-[#78636e]">
                            Choose the membership that matches your business
                            goals and become part of our growing community.
                        </p>
                    </div>

                    <div className="mt-16 grid items-stretch gap-8 md:grid-cols-3">
                        {plans.map((plan) => (
                            <div
                                key={plan.name}
                                className={`relative flex flex-col rounded-3xl border p-8 transition duration-300 hover:-translate-y-2 ${plan.popular
                                        ? "border-[#9b4774] bg-[#fcf1f6] shadow-xl shadow-[#8b4565]/10 md:scale-105"
                                        : "border-[#f0e1e8] bg-white shadow-sm hover:shadow-xl"
                                    }`}
                            >
                                {plan.popular && (
                                    <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#7c365d] px-6 py-2 text-xs font-bold text-white shadow-lg">
                                        ★ MOST POPULAR
                                    </span>
                                )}

                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-[#a4517c]">
                                        {plan.subtitle}
                                    </p>

                                    <h2 className="mt-3 text-2xl font-bold text-[#542642]">
                                        {plan.name}
                                    </h2>

                                    <p className="mt-3 min-h-12 text-sm leading-6 text-[#78636e]">
                                        {plan.description}
                                    </p>
                                </div>

                                <div className="mt-7">
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-4xl font-bold text-[#542642]">
                                            ₹{plan.price}
                                        </span>
                                        <span className="text-sm text-[#78636e]">
                                            / year
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs text-[#93828a]">
                                        One-year membership
                                    </p>
                                </div>

                                <div className="my-7 border-t border-[#ead9e1]" />

                                <h3 className="font-bold text-[#542642]">
                                    What's Included
                                </h3>

                                <ul className="mt-6 flex-1 space-y-5">
                                    {plan.features.map((feature) => (
                                        <li
                                            key={feature}
                                            className="flex items-start gap-3 text-sm leading-6 text-[#78636e]"
                                        >
                                            <span className="mt-0.5 font-bold text-[#9b4774]">
                                                ✓
                                            </span>
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={`/register?plan=${plan.name}`}
                                    className={`mt-9 block rounded-full px-5 py-3.5 text-center text-sm font-bold transition ${plan.popular
                                            ? "bg-[#7c365d] text-white hover:bg-[#602746]"
                                            : "border border-[#7c365d] text-[#7c365d] hover:bg-[#7c365d] hover:text-white"
                                        }`}
                                >
                                    Choose {plan.name} →
                                </Link>
                            </div>
                        ))}
                    </div>

                    <p className="mt-12 text-center text-xs leading-6 text-[#93828a]">
                        Proposed membership prices. Final plans and benefits
                        are subject to club approval.
                    </p>
                </section>

                {/* Comparison Table */}
                <section className="bg-[#f8f1f4] px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-7xl">
                        <div className="text-center">
                            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#9b4774]">
                                Compare Plans
                            </p>

                            <h2 className="mt-4 text-3xl font-bold text-[#542642] md:text-4xl">
                                Find the Right Plan for You
                            </h2>

                            <p className="mt-4 text-sm leading-7 text-[#78636e]">
                                Compare membership benefits before making your choice.
                            </p>
                        </div>

                        <div className="mt-12 overflow-x-auto rounded-3xl border border-[#f0e1e8] bg-white shadow-sm">
                            <table className="w-full min-w-[650px] border-collapse text-left">
                                <thead>
                                    <tr className="bg-[#542642] text-white">
                                        <th className="px-6 py-5 text-sm font-semibold">Benefits</th>
                                        <th className="px-6 py-5 text-center text-sm font-semibold">Starter</th>
                                        <th className="bg-[#7c365d] px-6 py-5 text-center text-sm font-semibold">Growth</th>
                                        <th className="px-6 py-5 text-center text-sm font-semibold">Premium</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {comparison.map((item, index) => (
                                        <tr
                                            key={item.feature}
                                            className={index % 2 === 0 ? "bg-[#fffaf7]" : "bg-white"}
                                        >
                                            <td className="px-6 py-5 text-sm font-medium text-[#542642]">
                                                {item.feature}
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <FeatureValue value={item.starter} />
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <FeatureValue value={item.growth} />
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <FeatureValue value={item.premium} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* Membership Process */}
                <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
                    <div className="text-center">
                        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#9b4774]">
                            How It Works
                        </p>

                        <h2 className="mt-4 text-3xl font-bold text-[#542642] md:text-4xl">
                            Become a Member in Simple Steps
                        </h2>
                    </div>

                    <div className="mt-12 grid gap-7 md:grid-cols-3">
                        {[
                            {
                                number: "01",
                                title: "Choose Your Plan",
                                description: "Explore the available plans and select the membership that suits your goals.",
                            },
                            {
                                number: "02",
                                title: "Complete Registration",
                                description: "Fill in your personal and business details to submit your membership application.",
                            },
                            {
                                number: "03",
                                title: "Join the Community",
                                description: "After membership approval and activation, access your member benefits.",
                            },
                        ].map((step) => (
                            <div
                                key={step.number}
                                className="rounded-3xl border border-[#f0e1e8] bg-white p-8 shadow-sm"
                            >
                                <span className="font-serif text-4xl italic text-[#c58aa7]">
                                    {step.number}
                                </span>

                                <h3 className="mt-6 text-xl font-bold text-[#542642]">
                                    {step.title}
                                </h3>

                                <p className="mt-4 text-sm leading-7 text-[#78636e]">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQ */}
                <section className="bg-[#f8f1f4] px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-4xl">
                        <div className="text-center">
                            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#9b4774]">
                                Got Questions?
                            </p>

                            <h2 className="mt-4 text-3xl font-bold text-[#542642] md:text-4xl">
                                Membership FAQs
                            </h2>
                        </div>

                        <div className="mt-12 space-y-5">
                            {faqs.map((faq) => (
                                <div
                                    key={faq.question}
                                    className="rounded-2xl border border-[#f0e1e8] bg-white p-6"
                                >
                                    <h3 className="font-bold text-[#542642]">
                                        {faq.question}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-[#78636e]">
                                        {faq.answer}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="px-6 py-20 md:py-24">
                    <div className="mx-auto max-w-5xl rounded-[2rem] bg-gradient-to-r from-[#542642] to-[#8b4565] px-7 py-14 text-center text-white shadow-xl md:px-16">
                        <h2 className="text-3xl font-bold md:text-4xl">
                            Your Growth Journey Starts Here
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#f5dce8]">
                            Take the next step for your business. Join a
                            supportive community of women entrepreneurs.
                        </p>

                        <Link
                            href="/register"
                            className="mt-8 inline-block rounded-full bg-white px-8 py-4 font-bold text-[#542642] transition hover:-translate-y-1 hover:bg-[#f5e8ee]"
                        >
                            Join the Club →
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}

export default MembershipPage;

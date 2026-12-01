
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const partners = [
    {
        id: 1,
        name: "Community Partners",
        type: "Community Support",
        description:
            "Organisations that support women entrepreneurs and help build a stronger business community.",
        icon: "🤝",
    },
    {
        id: 2,
        name: "Event Partners",
        type: "Event Collaboration",
        description:
            "Partners who help us organise networking meetups, workshops and business events.",
        icon: "🎤",
    },
    {
        id: 3,
        name: "Knowledge Partners",
        type: "Learning & Development",
        description:
            "Experts and organisations contributing business knowledge, mentorship and learning opportunities.",
        icon: "📚",
    },
];

export default function PartnersPage() {
    return (
        <>
            <Navbar />

            <main className="bg-[#fffaf7] min-h-screen">

                {/* Hero Section */}
                <section className="bg-[#542642] text-white px-6 py-20 text-center">
                    <p className="text-[#e7b98f] uppercase tracking-[3px] text-sm mb-4">
                        Growing Together
                    </p>

                    <h1 className="text-4xl md:text-5xl font-bold mb-6">
                        Sponsors & Partners
                    </h1>

                    <p className="max-w-2xl mx-auto text-white/80 leading-7">
                        We believe in the power of collaboration.
                        Together with our partners, we create opportunities
                        for women entrepreneurs to connect, learn and grow.
                    </p>
                </section>

                {/* Introduction */}
                <section className="max-w-4xl mx-auto px-6 py-16 text-center">
                    <h2 className="text-3xl font-bold text-[#542642] mb-5">
                        Stronger Together
                    </h2>

                    <p className="text-gray-600 leading-8">
                        Our sponsors and partners play an important role
                        in supporting our community. Through collaboration,
                        shared knowledge and resources, we aim to create
                        meaningful opportunities for women-led businesses.
                    </p>
                </section>

                {/* Partner Categories */}
                <section className="max-w-7xl mx-auto px-6 pb-16">

                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-[#542642] mb-3">
                            Our Partner Network
                        </h2>

                        <p className="text-gray-600">
                            Different forms of support that help our community grow.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-7">
                        {partners.map((partner) => (
                            <div
                                key={partner.id}
                                className="bg-white border border-[#f0e3e5] rounded-2xl p-8 text-center shadow-sm hover:shadow-lg transition"
                            >
                                <div className="w-16 h-16 mx-auto rounded-full bg-[#f5e9ee] flex items-center justify-center text-3xl mb-6">
                                    {partner.icon}
                                </div>

                                <p className="text-sm font-semibold text-[#b17a48] mb-3">
                                    {partner.type}
                                </p>

                                <h3 className="text-xl font-bold text-[#542642] mb-4">
                                    {partner.name}
                                </h3>

                                <p className="text-gray-600 text-sm leading-7">
                                    {partner.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Become a Partner */}
                <section className="bg-[#f4e9e8] px-6 py-16">
                    <div className="max-w-3xl mx-auto text-center">

                        <div className="text-5xl mb-5">🌟</div>

                        <h2 className="text-3xl font-bold text-[#542642] mb-4">
                            Become Our Partner
                        </h2>

                        <p className="text-gray-600 leading-7 mb-8">
                            Want to support women entrepreneurs and
                            collaborate with our community? We would
                            love to explore opportunities with you.
                        </p>

                        <Link
                            href="/contact"
                            className="inline-block bg-[#542642] text-white px-8 py-3 rounded-full font-semibold hover:bg-[#713653] transition"
                        >
                            Contact Us
                        </Link>

                    </div>
                </section>

            </main>

            <Footer />
        </>
    );
}

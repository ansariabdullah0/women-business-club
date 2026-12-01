
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const articles = [
    {
        id: 1,
        category: "Business Tips",
        title: "5 Ways to Grow Your Small Business",
        description:
            "Explore practical ways to attract customers, improve your services and grow your business.",
        readTime: "5 min read",
        icon: "📈",
    },
    {
        id: 2,
        category: "Marketing",
        title: "Build Your Business on Social Media",
        description:
            "Learn how to create a strong online presence and connect with your target audience.",
        readTime: "6 min read",
        icon: "📱",
    },
    {
        id: 3,
        category: "Finance",
        title: "Understanding Business Pricing",
        description:
            "Learn the basics of pricing your products and services while maintaining profit.",
        readTime: "4 min read",
        icon: "💰",
    },
    {
        id: 4,
        category: "Entrepreneurship",
        title: "Starting a Business from Home",
        description:
            "Simple steps to turn your business idea into a practical home-based venture.",
        readTime: "7 min read",
        icon: "🏡",
    },
    {
        id: 5,
        category: "Marketing",
        title: "Create a Strong Business Brand",
        description:
            "Understand branding, customer trust and how to make your business memorable.",
        readTime: "5 min read",
        icon: "✨",
    },
    {
        id: 6,
        category: "Business Tips",
        title: "Build Meaningful Business Connections",
        description:
            "Discover how networking and collaboration can create new business opportunities.",
        readTime: "4 min read",
        icon: "🤝",
    },
];

const categories = [
    "All",
    "Business Tips",
    "Marketing",
    "Finance",
    "Entrepreneurship",
];

export default function ResourcesPage() {
    return (
        <>
            <Navbar />

            <main className="bg-[#fffaf7] min-h-screen">

                {/* Hero */}
                <section className="bg-[#542642] text-white px-6 py-20 text-center">
                    <p className="text-[#e7b98f] uppercase tracking-[3px] text-sm mb-4">
                        Learn • Grow • Succeed
                    </p>

                    <h1 className="text-4xl md:text-5xl font-bold mb-6">
                        Blog & Resources
                    </h1>

                    <p className="max-w-2xl mx-auto text-white/80 leading-7">
                        Discover helpful business tips, learning resources
                        and practical ideas to support your entrepreneurial journey.
                    </p>
                </section>

                {/* Articles */}
                <section className="max-w-7xl mx-auto px-6 py-16">

                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-[#542642] mb-3">
                            Explore Our Articles
                        </h2>

                        <p className="text-gray-600">
                            Knowledge and inspiration for your business journey.
                        </p>
                    </div>

                    {/* Category Buttons */}
                    <div className="flex flex-wrap justify-center gap-3 mb-12">
                        {categories.map((category) => (
                            <Link
                                key={category}
                                href={`/resources?category=${encodeURIComponent(category)}`}
                                className="px-5 py-2 rounded-full border border-[#e8d8df] bg-white text-[#542642] text-sm hover:bg-[#542642] hover:text-white transition"
                            >
                                {category}
                            </Link>
                        ))}
                    </div>

                    {/* Article Cards */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
                        {articles.map((article) => (
                            <article
                                key={article.id}
                                className="bg-white rounded-2xl border border-[#f0e3e5] p-7 shadow-sm hover:shadow-lg transition"
                            >
                                <div className="w-14 h-14 rounded-xl bg-[#f5e9ee] flex items-center justify-center text-3xl mb-6">
                                    {article.icon}
                                </div>

                                <p className="text-sm text-[#a66b42] font-semibold mb-3">
                                    {article.category}
                                </p>

                                <h3 className="text-xl font-bold text-[#542642] mb-3">
                                    {article.title}
                                </h3>

                                <p className="text-gray-600 leading-7 text-sm mb-6">
                                    {article.description}
                                </p>

                                <div className="flex items-center justify-between border-t border-[#f0e3e5] pt-4">
                                    <span className="text-xs text-gray-500">
                                        {article.readTime}
                                    </span>

                                    <span className="text-sm font-semibold text-[#8b4565]">
                                        Coming Soon
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>

                </section>

                {/* Resource Library */}
                <section className="bg-[#f4e9e8] px-6 py-16">
                    <div className="max-w-4xl mx-auto text-center">

                        <div className="text-5xl mb-5">📚</div>

                        <h2 className="text-3xl font-bold text-[#542642] mb-4">
                            Member Resource Library
                        </h2>

                        <p className="text-gray-600 leading-7 mb-8">
                            Access business templates, checklists, learning
                            materials and helpful resources to support your growth.
                        </p>

                        <Link
                            href="/membership"
                            className="inline-block bg-[#542642] text-white px-8 py-3 rounded-full font-semibold hover:bg-[#713653] transition"
                        >
                            Explore Membership
                        </Link>

                    </div>
                </section>

            </main>

            <Footer />
        </>
    );
}

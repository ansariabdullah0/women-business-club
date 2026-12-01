
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export const metadata = {
    title: "Community Guidelines | Women Business Club",
    description:
        "Read the community guidelines for members of Women Business Club.",
};

const guidelines = [
    {
        number: "01",
        title: "Respect Everyone",
        description:
            "Treat every member with respect, kindness and professionalism. Discrimination, harassment, bullying or offensive behaviour is not acceptable.",
    },
    {
        number: "02",
        title: "Support and Collaboration",
        description:
            "Encourage other members, share knowledge and build meaningful business relationships. Maintain a positive and supportive environment.",
    },
    {
        number: "03",
        title: "Business Promotion",
        description:
            "Promote your products and services responsibly. Avoid spam, misleading claims, repeated promotional messages or unwanted advertisements.",
    },
    {
        number: "04",
        title: "Privacy and Confidentiality",
        description:
            "Respect the privacy of other members. Do not share personal information, contact details, private conversations or business information without permission.",
    },
    {
        number: "05",
        title: "Events and Meetups",
        description:
            "Follow event instructions, respect speakers and participants, arrive on time and maintain professional behaviour during club activities.",
    },
    {
        number: "06",
        title: "Photos and Videos",
        description:
            "Respect the consent of members before taking or sharing identifiable photos and videos. Follow the club's photo and video consent guidelines.",
    },
    {
        number: "07",
        title: "Honest Communication",
        description:
            "Provide accurate information about your business, products and services. Do not impersonate another person or publish misleading information.",
    },
    {
        number: "08",
        title: "Report Inappropriate Behaviour",
        description:
            "If you experience or notice harassment, spam, fraud or other inappropriate behaviour, contact the club administration.",
    },
];

export default function CommunityGuidelinesPage() {
    return (
        <>
            <Navbar />

            <main className="bg-[#fffaf7] min-h-screen">

                {/* Hero */}
                <section className="bg-[#542642] text-white px-6 py-20 text-center">
                    <div className="max-w-4xl mx-auto">
                        <p className="text-[#f5c6a5] font-semibold tracking-widest uppercase text-sm mb-4">
                            Our Community
                        </p>

                        <h1 className="text-4xl md:text-5xl font-bold mb-6">
                            Community Guidelines
                        </h1>

                        <p className="text-white/80 text-lg leading-8 max-w-2xl mx-auto">
                            Together, we can create a respectful, supportive
                            and empowering environment where women entrepreneurs
                            can connect, learn and grow.
                        </p>
                    </div>
                </section>

                {/* Introduction */}
                <section className="max-w-5xl mx-auto px-6 py-14">
                    <div className="bg-white border border-[#f0e2dc] rounded-2xl p-7 md:p-10 shadow-sm">
                        <h2 className="text-2xl font-bold text-[#542642] mb-4">
                            Our Community Promise
                        </h2>

                        <p className="text-gray-600 leading-8">
                            Women Business Club aims to provide a safe,
                            welcoming and professional community for women
                            entrepreneurs and business owners. These guidelines
                            help every member contribute positively and maintain
                            trust within the community.
                        </p>
                    </div>
                </section>

                {/* Guidelines */}
                <section className="max-w-5xl mx-auto px-6 pb-16">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-[#542642] mb-3">
                            Our Community Rules
                        </h2>

                        <p className="text-gray-500">
                            Please follow these guidelines while participating
                            in club activities.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {guidelines.map((item) => (
                            <div
                                key={item.number}
                                className="bg-white border border-[#f0e2dc] rounded-2xl p-7 hover:shadow-lg hover:-translate-y-1 transition duration-300"
                            >
                                <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#f8e9e5] text-[#542642] font-bold mb-5">
                                    {item.number}
                                </span>

                                <h3 className="text-xl font-bold text-[#542642] mb-3">
                                    {item.title}
                                </h3>

                                <p className="text-gray-600 leading-7">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Action */}
                <section className="bg-[#f8eee9] px-6 py-16 text-center">
                    <div className="max-w-3xl mx-auto">
                        <h2 className="text-3xl font-bold text-[#542642] mb-4">
                            Need Help?
                        </h2>

                        <p className="text-gray-600 leading-7 mb-7">
                            If you have questions or want to report a concern,
                            our team is here to help.
                        </p>

                        <Link
                            href="/contact"
                            className="inline-block bg-[#542642] text-white px-8 py-3 rounded-full font-semibold hover:bg-[#713653] hover:shadow-lg hover:-translate-y-1 transition duration-300"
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

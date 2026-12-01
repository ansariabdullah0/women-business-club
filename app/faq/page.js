
"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const faqData = [
    {
        category: "Membership",
        questions: [
            {
                question: "Who can join Women Business Club?",
                answer: "Women entrepreneurs, business owners, professionals, freelancers and women interested in starting a business can join our community."
            },
            {
                question: "What membership plans are available?",
                answer: "We offer Starter, Growth and Premium membership plans with different benefits and opportunities."
            },
            {
                question: "How long is the membership valid?",
                answer: "Membership is valid for one year from the date of activation."
            },
        ],
    },
    {
        category: "Payments",
        questions: [
            {
                question: "How can I pay for membership?",
                answer: "Membership payments will be supported through secure online payment options such as UPI, debit cards and credit cards."
            },
            {
                question: "Will I receive a payment receipt?",
                answer: "Yes. A payment receipt or invoice will be provided after successful payment."
            },
        ],
    },
    {
        category: "Events",
        questions: [
            {
                question: "Can members attend business events?",
                answer: "Yes. Members can participate in networking meetups, workshops and other club events according to their membership benefits."
            },
            {
                question: "Do I need to register for an event?",
                answer: "Yes. Event registration may be required because some events have limited seats."
            },
        ],
    },
    {
        category: "Business Directory",
        questions: [
            {
                question: "Can I list my business in the directory?",
                answer: "Yes. Members can submit their business details for inclusion in the Women Business Club directory."
            },
            {
                question: "Can I update my business information?",
                answer: "Members will be able to manage their business profile and update their information through their member account."
            },
        ],
    },
];

export default function FAQPage() {
    const [openQuestion, setOpenQuestion] = useState(null);

    return (
        <>
            <Navbar />

            <main className="bg-[#fffaf7] min-h-screen">

                {/* Hero */}
                <section className="bg-[#542642] text-white px-6 py-20 text-center">
                    <p className="text-[#f3c8d8] uppercase tracking-[3px] text-sm mb-4">
                        Help & Support
                    </p>

                    <h1 className="text-4xl md:text-5xl font-bold mb-5">
                        Frequently Asked Questions
                    </h1>

                    <p className="max-w-2xl mx-auto text-white/80 leading-7">
                        Find answers to common questions about membership,
                        events, payments and our business community.
                    </p>
                </section>

                {/* FAQ Questions */}
                <section className="max-w-4xl mx-auto px-6 py-16">

                    {faqData.map((section) => (
                        <div key={section.category} className="mb-12">

                            <h2 className="text-2xl font-bold text-[#542642] mb-5">
                                {section.category}
                            </h2>

                            <div className="space-y-4">
                                {section.questions.map((item, index) => {
                                    const questionId =
                                        `${section.category}-${index}`;

                                    const isOpen = openQuestion === questionId;

                                    return (
                                        <div
                                            key={questionId}
                                            className="bg-white border border-[#f0dfe6] rounded-xl shadow-sm overflow-hidden"
                                        >
                                            <button
                                                onClick={() =>
                                                    setOpenQuestion(
                                                        isOpen ? null : questionId
                                                    )
                                                }
                                                className="w-full flex items-center justify-between gap-4 text-left p-5 text-[#542642] font-semibold hover:bg-[#fff5f8] transition"
                                            >
                                                <span>{item.question}</span>

                                                <span className="text-xl shrink-0">
                                                    {isOpen ? "−" : "+"}
                                                </span>
                                            </button>

                                            {isOpen && (
                                                <div className="px-5 pb-5 text-[#765d69] leading-7 border-t border-[#f5e8ed] pt-4">
                                                    {item.answer}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                        </div>
                    ))}

                </section>

                {/* Contact CTA */}
                <section className="bg-[#f7eaf0] px-6 py-14 text-center">
                    <h2 className="text-3xl font-bold text-[#542642] mb-4">
                        Still Have Questions?
                    </h2>

                    <p className="text-[#765d69] mb-7">
                        We are here to help you.
                    </p>

                    <a
                        href="/contact"
                        className="inline-block bg-[#8b4565] text-white px-8 py-3 rounded-full font-semibold hover:bg-[#713650] hover:-translate-y-1 transition"
                    >
                        Contact Us
                    </a>
                </section>

            </main>

            <Footer />
        </>
    );
}

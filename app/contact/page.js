
"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
    });

    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        setSubmitted(true);

        setFormData({
            name: "",
            email: "",
            phone: "",
            subject: "",
            message: "",
        });
    };

    return (
        <>
            <Navbar />

            <main className="bg-[#fffaf7] min-h-screen">

                {/* Hero Section */}
                <section className="bg-[#542642] text-white px-6 py-20 text-center">
                    <p className="text-[#f3c8d8] uppercase tracking-[3px] text-sm mb-4">
                        Get In Touch
                    </p>

                    <h1 className="text-4xl md:text-5xl font-bold mb-5">
                        Contact Us
                    </h1>

                    <p className="max-w-2xl mx-auto text-white/80 leading-7">
                        Have a question or want to collaborate with us?
                        We would love to hear from you.
                    </p>
                </section>

                {/* Contact Section */}
                <section className="max-w-7xl mx-auto px-6 py-16">

                    <div className="grid lg:grid-cols-2 gap-12">

                        {/* Left Content */}
                        <div>
                            <p className="text-[#a34f75] font-semibold uppercase tracking-wider text-sm mb-3">
                                Let's Connect
                            </p>

                            <h2 className="text-3xl md:text-4xl font-bold text-[#542642] mb-5">
                                We'd Love To Hear From You
                            </h2>

                            <p className="text-[#765d69] leading-8 mb-8">
                                Whether you are interested in membership,
                                upcoming events, business partnerships or
                                simply want to learn more about our community,
                                feel free to reach out.
                            </p>

                            <div className="space-y-5">

                                <div className="bg-white p-6 rounded-2xl border border-[#f0dfe6]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-[#f7eaf0] flex items-center justify-center text-2xl">
                                            💼
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-[#542642]">
                                                Membership Enquiries
                                            </h3>
                                            <p className="text-sm text-[#765d69]">
                                                Questions about joining our club.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl border border-[#f0dfe6]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-[#f7eaf0] flex items-center justify-center text-2xl">
                                            🎉
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-[#542642]">
                                                Events & Workshops
                                            </h3>
                                            <p className="text-sm text-[#765d69]">
                                                Enquiries about events and meetups.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl border border-[#f0dfe6]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-[#f7eaf0] flex items-center justify-center text-2xl">
                                            🤝
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-[#542642]">
                                                Business Partnerships
                                            </h3>
                                            <p className="text-sm text-[#765d69]">
                                                Interested in collaborating with us?
                                            </p>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="bg-white p-7 md:p-9 rounded-2xl shadow-lg border border-[#f0dfe6]">

                            <h2 className="text-2xl font-bold text-[#542642] mb-2">
                                Send Us a Message
                            </h2>

                            <p className="text-sm text-[#765d69] mb-7">
                                Fill out the form below and share your enquiry.
                            </p>

                            {submitted && (
                                <div className="bg-green-50 text-green-700 p-4 rounded-lg mb-6 text-sm">
                                    Thank you! Your message has been submitted in this demo.
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">

                                <div>
                                    <label className="block text-sm font-semibold text-[#542642] mb-2">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter your name"
                                        required
                                        className="w-full border border-[#e8d5df] rounded-lg px-4 py-3 outline-none focus:border-[#8b4565] focus:ring-2 focus:ring-[#8b4565]/10"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-[#542642] mb-2">
                                        Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter your email"
                                        required
                                        className="w-full border border-[#e8d5df] rounded-lg px-4 py-3 outline-none focus:border-[#8b4565] focus:ring-2 focus:ring-[#8b4565]/10"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-[#542642] mb-2">
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="Enter your phone number"
                                        className="w-full border border-[#e8d5df] rounded-lg px-4 py-3 outline-none focus:border-[#8b4565] focus:ring-2 focus:ring-[#8b4565]/10"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-[#542642] mb-2">
                                        Subject *
                                    </label>
                                    <select
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-[#e8d5df] rounded-lg px-4 py-3 outline-none focus:border-[#8b4565] focus:ring-2 focus:ring-[#8b4565]/10 bg-white"
                                    >
                                        <option value="">Select a subject</option>
                                        <option value="Membership">Membership</option>
                                        <option value="Events">Events & Workshops</option>
                                        <option value="Partnership">Business Partnership</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-[#542642] mb-2">
                                        Your Message *
                                    </label>
                                    <textarea
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        placeholder="Write your message here..."
                                        rows="5"
                                        required
                                        className="w-full border border-[#e8d5df] rounded-lg px-4 py-3 outline-none focus:border-[#8b4565] focus:ring-2 focus:ring-[#8b4565]/10 resize-none"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-[#8b4565] text-white py-3 rounded-full font-semibold hover:bg-[#713650] hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                                >
                                    Send Message →
                                </button>

                                <p className="text-xs text-[#987d8b] text-center">
                                    Demo form: messages are not yet saved or sent.
                                </p>

                            </form>
                        </div>

                    </div>
                </section>

            </main>

            <Footer />
        </>
    );
}

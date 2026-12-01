import Link from "next/link";

function Footer() {
    return (
        <footer className="bg-[#542642] text-white">

            <div className="max-w-7xl mx-auto px-6 py-14">

                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Club Information */}
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-white text-[#8b4565] flex items-center justify-center font-bold text-xl">
                                W
                            </div>

                            <h2 className="text-xl font-bold">
                                Women Business Club
                            </h2>
                        </div>

                        <p className="mt-5 text-sm leading-7 text-[#e8d8e0]">
                            A community where women entrepreneurs connect,
                            learn, grow and support each other.
                        </p>

                        <p className="mt-4 text-sm text-[#e8d8e0]">
                            Connect. Collaborate. Create.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="font-semibold text-lg">
                            Quick Links
                        </h3>

                        <div className="mt-5 flex flex-col gap-3 text-sm text-[#e8d8e0]">

                            <Link href="/" className="hover:text-white transition">
                                Home
                            </Link>

                            <Link href="/about" className="hover:text-white transition">
                                About Us
                            </Link>

                            <Link href="/events" className="hover:text-white transition">
                                Events & Meetups
                            </Link>

                            <Link href="/membership" className="hover:text-white transition">
                                Membership Plans
                            </Link>

                            <Link href="/directory" className="hover:text-white transition">
                                Business Directory
                            </Link>

                            <Link href="/success-stories" className="hover:text-white transition">
                                Success Stories
                            </Link>

                        </div>
                    </div>

                    {/* Useful Links */}
                    <div>
                        <h3 className="font-semibold text-lg">
                            Useful Links
                        </h3>

                        <div className="mt-5 flex flex-col gap-3 text-sm text-[#e8d8e0]">

                            <Link href="/gallery" className="hover:text-white transition">
                                Gallery
                            </Link>

                            <Link href="/resources" className="hover:text-white transition">
                                Blog & Resources
                            </Link>

                            <Link href="/faq" className="hover:text-white transition">
                                FAQs
                            </Link>

                            <Link href="/privacy" className="hover:text-white transition">
                                Privacy Policy
                            </Link>

                            <Link href="/terms" className="hover:text-white transition">
                                Terms & Conditions
                            </Link>

                            <Link href="/refund-policy" className="hover:text-white transition">
                                Refund & Cancellation Policy
                            </Link>

                            <Link href="/community-guidelines" className="hover:text-white transition">
                                Community Guidelines
                            </Link>

                            <Link href="/admin-login" className="hover:text-white transition">
                                Admin Login
                            </Link>

                        </div>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="font-semibold text-lg">
                            Contact Us
                        </h3>

                        <p className="mt-5 text-sm leading-7 text-[#e8d8e0]">
                            Have questions about joining our community?
                            We would love to hear from you.
                        </p>

                        <Link
                            href="/contact"
                            className="inline-block mt-5 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#542642] hover:bg-[#f5e8ee] transition"
                        >
                            Get in Touch
                        </Link>

                        <div className="mt-5 text-sm text-[#e8d8e0]">
                            Join our community and grow together.
                        </div>
                    </div>

                </div>

                {/* Bottom Section */}
                <div className="mt-12 border-t border-[#79566a] pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">

                    <div className="flex flex-col items-center gap-2 md:items-start">

                        <p className="text-sm text-[#e8d8e0]">
                            © {new Date().getFullYear()} Women Business Club.
                            All rights reserved.
                        </p>

                        <p className="text-sm text-[#e8d8e0]">
                            Powered by{" "}
                            <a
                                href="https://www.cubosquare.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-pink-200 transition hover:text-white hover:underline"
                            >
                                Cubosquare Technology Pvt. Ltd.
                            </a>
                        </p>

                    </div>

                    <p className="text-sm text-[#e8d8e0]">
                        Made with care for women entrepreneurs.
                    </p>

                </div>

            </div>

        </footer>
    );
}

export default Footer;
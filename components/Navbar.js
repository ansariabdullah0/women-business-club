
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);

    const closeMenu = () => {
        setMenuOpen(false);
        setMoreOpen(false);
    };

    const navLinkClass =
        "relative py-2 text-sm font-medium text-[#654354] transition-colors duration-300 hover:text-[#a34f75] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#a34f75] after:transition-all after:duration-300 hover:after:w-full";

    const moreLinks = [
        { name: "Business Directory", href: "/directory" },
        { name: "Success Stories", href: "/success-stories" },
        { name: "Gallery", href: "/gallery" },
        { name: "Blog & Resources", href: "/resources" },
        { name: "Sponsors & Partners", href: "/partners" },
        { name: "FAQ", href: "/faq" },
        { name: "Contact Us", href: "/contact" },
    ];

    return (
        <header className="sticky top-0 z-50 w-full bg-[#fffaf7] border-b border-[#f1e3df] shadow-sm">

            <nav className="max-w-7xl mx-auto px-4 md:px-6 py-2 flex items-center justify-between gap-4">

                {/* Website Logo */}
                <Link
                    href="/"
                    onClick={closeMenu}
                    className="shrink-0 transition-transform duration-300 hover:scale-[1.02]"
                    aria-label="Women Business Club Home"
                >
                    <Image
                        src="/wbc-logo.png"
                        alt="Women Business Club - Connect Grow Empower"
                        width={768}
                        height={512}
                        priority
                        className="w-[115px] sm:w-[130px] lg:w-[145px] h-auto object-contain"
                    />
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center gap-6">

                    <Link href="/" className={navLinkClass}>
                        Home
                    </Link>

                    <Link href="/about" className={navLinkClass}>
                        About
                    </Link>

                    <Link href="/membership" className={navLinkClass}>
                        Membership
                    </Link>

                    <Link href="/events" className={navLinkClass}>
                        Events
                    </Link>

                    {/* More Dropdown */}
                    <div
                        className="relative group"
                        onMouseEnter={() => setMoreOpen(true)}
                        onMouseLeave={() => setMoreOpen(false)}
                    >
                        <button
                            onClick={() => setMoreOpen(!moreOpen)}
                            onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                    setMoreOpen(false);
                                }
                            }}
                            aria-expanded={moreOpen}
                            aria-haspopup="true"
                            className={`${navLinkClass} flex items-center gap-1`}
                        >
                            More

                            <span
                                className={`text-xs transition-transform duration-300 ${moreOpen ? "rotate-180" : ""
                                    }`}
                            >
                                ▼
                            </span>
                        </button>

                        <div
                            className={`absolute top-full right-0 pt-3 w-60 transition-all duration-200 ${moreOpen
                                ? "visible opacity-100 translate-y-0"
                                : "invisible opacity-0 translate-y-2"
                                }`}
                        >
                            <div className="bg-white rounded-xl shadow-xl border border-[#f1e3df] p-2">

                                {moreLinks.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeMenu}
                                        className="block px-4 py-3 rounded-lg text-sm text-[#654354] hover:bg-[#f8edf2] hover:text-[#8b4565] hover:translate-x-1 transition-all duration-200"
                                    >
                                        {item.name}
                                    </Link>
                                ))}

                            </div>
                        </div>
                    </div>

                </div>

                {/* Desktop Login and Join Buttons */}
                <div className="hidden lg:flex items-center gap-3">

                    <Link
                        href="/login"
                        className="border border-[#8b4565] text-[#8b4565] px-5 py-2.5 rounded-full font-semibold hover:bg-[#f8edf2] hover:shadow-md hover:-translate-y-1 active:scale-95 transition-all duration-300"
                    >
                        Login
                    </Link>

                    <Link
                        href="/register"
                        className="bg-[#8b4565] text-white px-6 py-2.5 rounded-full font-semibold shadow-sm hover:bg-[#713650] hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all duration-300"
                    >
                        Join the Club
                    </Link>

                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => {
                        setMenuOpen(!menuOpen);
                        setMoreOpen(false);
                    }}
                    className="lg:hidden text-[#512d40] text-3xl hover:text-[#a34f75] transition"
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? "×" : "☰"}
                </button>

            </nav>

            {/* Mobile Navigation */}
            {menuOpen && (
                <div className="lg:hidden bg-[#fffaf7] border-t border-[#f1e3df] px-6 py-5 shadow-lg">

                    <div className="flex flex-col gap-2 text-sm font-medium">

                        <Link
                            href="/"
                            onClick={closeMenu}
                            className="mobile-link py-3 text-[#654354] hover:text-[#a34f75]"
                        >
                            Home
                        </Link>

                        <Link
                            href="/about"
                            onClick={closeMenu}
                            className="mobile-link py-3 text-[#654354] hover:text-[#a34f75]"
                        >
                            About
                        </Link>

                        <Link
                            href="/membership"
                            onClick={closeMenu}
                            className="mobile-link py-3 text-[#654354] hover:text-[#a34f75]"
                        >
                            Membership
                        </Link>

                        <Link
                            href="/events"
                            onClick={closeMenu}
                            className="mobile-link py-3 text-[#654354] hover:text-[#a34f75]"
                        >
                            Events
                        </Link>

                        {/* Mobile More Dropdown */}
                        <button
                            onClick={() => setMoreOpen(!moreOpen)}
                            className="flex items-center justify-between py-3 text-[#654354] hover:text-[#a34f75] transition"
                            aria-expanded={moreOpen}
                        >
                            More

                            <span
                                className={`transition-transform duration-300 ${moreOpen ? "rotate-180" : ""
                                    }`}
                            >
                                ▼
                            </span>
                        </button>

                        {moreOpen && (
                            <div className="ml-3 pl-4 border-l-2 border-[#e8cbd8] flex flex-col gap-1">

                                {moreLinks.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeMenu}
                                        className="py-3 text-[#654354] hover:text-[#a34f75] hover:translate-x-1 transition-all"
                                    >
                                        {item.name}
                                    </Link>
                                ))}

                            </div>
                        )}

                        <div className="border-t border-[#f1e3df] my-2"></div>

                        {/* Mobile Login Button */}
                        <Link
                            href="/login"
                            onClick={closeMenu}
                            className="border border-[#8b4565] text-[#8b4565] text-center px-5 py-3 rounded-full font-semibold hover:bg-[#f8edf2] transition-all duration-300"
                        >
                            Login
                        </Link>

                        {/* Mobile Join Button */}
                        <Link
                            href="/register"
                            onClick={closeMenu}
                            className="bg-[#8b4565] text-white text-center px-5 py-3 rounded-full font-semibold hover:bg-[#713650] hover:shadow-lg transition-all duration-300"
                        >
                            Join the Club
                        </Link>

                    </div>

                </div>
            )}

        </header>
    );
}

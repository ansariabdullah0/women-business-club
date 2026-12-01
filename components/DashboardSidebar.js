"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const menuItems = [
    { name: "Overview", href: "/dashboard", icon: "grid" },
    { name: "My Profile", href: "/dashboard/profile", icon: "user" },
    { name: "Change Password", href: "/dashboard/change-password", icon: "lock" },
    { name: "My Membership", href: "/dashboard/membership", icon: "credit-card" },
    { name: "Digital ID Card", href: "/dashboard/id-card", icon: "id-card" },
    { name: "Business Directory", href: "/directory", icon: "building" },
    { name: "Resources", href: "/resources", icon: "book-open" },
];

function MenuIcon({ name }) {
    const paths = {
        grid: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
            </>
        ),

        user: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </>
        ),

        lock: (
            <>
                <rect x="3" y="10" width="18" height="11" rx="2" />
                <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                <path d="M12 14v3" />
            </>
        ),

        "credit-card": (
            <>
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
            </>
        ),

        "id-card": (
            <>
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <circle cx="8" cy="10" r="2.5" />
                <path d="M4.5 16a3.5 3.5 0 0 1 7 0M14 9h4M14 13h4" />
            </>
        ),

        building: (
            <>
                <rect x="4" y="3" width="16" height="18" rx="1" />
                <path d="M9 21v-4h6v4M8 7h2m4 0h2m-8 4h2m4 0h2" />
            </>
        ),

        "book-open": (
            <>
                <path d="M12 7v14M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13h-5a4 4 0 0 0-4 3 4 4 0 0 0-4-3H3z" />
            </>
        ),
    };

    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {paths[name]}
        </svg>
    );
}

export default function DashboardSidebar({ children }) {
    const router = useRouter();

    const [isLoggingOut, setIsLoggingOut] = useState(false);

    async function handleLogout() {
        if (isLoggingOut) return;

        setIsLoggingOut(true);

        try {
            const response = await fetch("/api/logout", {
                method: "POST",
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Logout failed");
            }

            router.replace("/login");
            router.refresh();

        } catch (error) {
            console.error("Logout Error:", error);

            alert("Logout failed. Please try again.");

            setIsLoggingOut(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#fffaf7] md:flex">

            {/* SIDEBAR */}
            <aside className="w-full shrink-0 border-b border-[#f0dfe7] bg-white md:sticky md:top-0 md:h-screen md:w-64 md:overflow-y-auto md:border-b-0 md:border-r">

                {/* LOGO */}
                <div className="border-b border-[#f1e3df] px-6 py-6">

                    <Link
                        href="/"
                        className="text-xl font-bold text-[#512d40] transition hover:text-[#a34f75]"
                    >
                        Women Business Club
                    </Link>

                    <p className="mt-1 text-xs text-[#987b89]">
                        Member Dashboard
                    </p>

                </div>

                {/* NAVIGATION */}
                <nav className="p-4">

                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#a58b98]">
                        Member Menu
                    </p>

                    <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-col">

                        {menuItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#654354] transition-all duration-200 hover:translate-x-1 hover:bg-[#f8edf2] hover:text-[#8b4565] md:w-full"
                            >
                                <MenuIcon name={item.icon} />

                                <span>{item.name}</span>
                            </Link>
                        ))}

                    </div>
                </nav>

                {/* BOTTOM ACTIONS */}
                <div className="border-t border-[#f1e3df] p-4 md:mt-6">

                    {/* BACK TO WEBSITE */}
                    <Link
                        href="/"
                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#8b4565] transition hover:bg-[#f8edf2]"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M19 12H5" />
                            <path d="m12 19-7-7 7-7" />
                        </svg>

                        Back to Website
                    </Link>

                    {/* LOGOUT */}
                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M10 17l5-5-5-5" />
                            <path d="M15 12H3" />
                            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                        </svg>

                        {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>

                </div>

            </aside>

            {/* PAGE CONTENT */}
            <main className="min-w-0 flex-1 p-5 sm:p-8">
                {children}
            </main>

        </div>
    );
}
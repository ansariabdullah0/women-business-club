
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminLogoutButton from "@/components/AdminLogoutButton";

const menuItems = [
    {
        name: "Overview",
        href: "/admin",
        icon: "grid",
    },
    {
        name: "Manage Members",
        href: "/admin/members",
        icon: "users",
    },
    {
        name: "Membership & Payments",
        href: "/admin/memberships",
        icon: "credit-card",
    },
    {
        name: "Manage Events",
        href: "/admin/events",
        icon: "calendar",
    },
    {
        name: "Add Event Photos",
        href: "/admin/event-gallery",
        icon: "images",
    },
    {
        name: "Business Listings",
        href: "/admin/businesses",
        icon: "building",
    },
    {
        name: "Manage Coupons",
        href: "/admin/coupons",
        icon: "ticket",
    },
    {
        name: "Change Password",
        href: "/admin/change-password",
        icon: "lock",
    },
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

        users: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        ),

        "credit-card": (
            <>
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
            </>
        ),

        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 11h18" />
            </>
        ),

        images: (
            <>
                <rect x="3" y="3" width="15" height="15" rx="2" />
                <circle cx="8" cy="8" r="1.5" />
                <path d="m4 15 4-4 3 3 2-2 4 4" />
                <path d="M18 8h3v13H8v-3" />
            </>
        ),

        building: (
            <>
                <rect x="4" y="3" width="16" height="18" rx="1" />
                <path d="M9 21v-4h6v4M8 7h2m4 0h2m-8 4h2m4 0h2" />
            </>
        ),

        ticket: (
            <>
                <path d="M2 9a3 3 0 0 0 0 6v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a3 3 0 0 0 0-6V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
                <path d="M13 3v2m0 4v2m0 4v2m0 4v2" />
            </>
        ),

        lock: (
            <>
                <rect x="3" y="10" width="18" height="11" rx="2" />
                <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                <path d="M12 14v3" />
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

export default function AdminLayout({ children }) {
    const pathname = usePathname();

    const authPages = [
        "/admin/login",
        "/admin/forgot-password",
        "/admin/reset-password",
    ];

    if (authPages.includes(pathname)) {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen bg-[#fffaf7] md:flex">

            {/* Admin Sidebar */}
            <aside className="w-full shrink-0 border-b border-[#f0dfe7] bg-white md:sticky md:top-0 md:h-screen md:w-64 md:overflow-y-auto md:border-b-0 md:border-r">

                {/* Brand */}
                <div className="border-b border-[#f1e3df] px-6 py-6">
                    <Link
                        href="/"
                        className="text-xl font-bold text-[#512d40] transition hover:text-[#a34f75]"
                    >
                        Women Business Club
                    </Link>

                    <p className="mt-1 text-xs text-[#987b89]">
                        Admin Panel
                    </p>
                </div>

                {/* Navigation */}
                <nav className="p-4">

                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#a58b98]">
                        Administration
                    </p>

                    <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-col">

                        {menuItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 hover:translate-x-1 hover:bg-[#f8edf2] hover:text-[#8b4565] md:w-full ${pathname === item.href ||
                                    (item.href !== "/admin" &&
                                        pathname.startsWith(`${item.href}/`))
                                    ? "bg-[#f8edf2] text-[#8b4565]"
                                    : "text-[#654354]"
                                    }`}
                            >
                                <MenuIcon name={item.icon} />
                                <span>{item.name}</span>
                            </Link>
                        ))}

                    </div>
                </nav>

                {/* Logout and Back to Website */}
                <div className="border-t border-[#f1e3df] p-4 md:mt-6">

                    <AdminLogoutButton />

                    <div className="mt-2">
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
                    </div>

                </div>

            </aside>

            {/* Admin Content */}
            <main className="min-w-0 flex-1 p-5 sm:p-8">
                {children}
            </main>

        </div>
    );
}

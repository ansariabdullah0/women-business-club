
import { NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";

export function proxy(request) {
    const { pathname } = request.nextUrl;

    // Allow public admin authentication pages.
    // These pages must work without an existing login session.
    const publicAdminPages = [
        "/admin/login",
        "/admin/forgot-password",
        "/admin/reset-password",
    ];

    if (publicAdminPages.includes(pathname)) {
        return NextResponse.next();
    }

    // Read session cookie
    const token = request.cookies.get("wbc_session")?.value;

    // Verify session
    const session = verifySessionToken(token);

    // Protect member dashboard
    if (pathname.startsWith("/dashboard")) {

        if (!session) {
            return NextResponse.redirect(
                new URL("/login", request.url)
            );
        }

        // Only members can access member dashboard
        if (session.role !== "member") {
            return NextResponse.redirect(
                new URL("/login", request.url)
            );
        }
    }

    // Protect admin panel
    if (pathname.startsWith("/admin")) {

        if (!session) {
            return NextResponse.redirect(
                new URL("/admin/login", request.url)
            );
        }

        // Only admins can access admin dashboard
        if (session.role !== "admin") {
            return NextResponse.redirect(
                new URL("/dashboard", request.url)
            );
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/admin/:path*",
    ],
};

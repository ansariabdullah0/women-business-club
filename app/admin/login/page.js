
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin(e) {
        e.preventDefault();

        if (loading) return;

        setError("");
        setLoading(true);

        try {
            const response = await fetch("/api/admin/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                setError(data.message || "Login failed.");
                return;
            }

            router.replace("/admin");
            router.refresh();

        } catch (error) {
            console.error("Admin Login Error:", error);
            setError("Something went wrong. Please try again.");

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#faf6f8] flex items-center justify-center px-5 py-12">

            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

                <div className="text-center mb-8">

                    {/* Professional Login Icon */}
                    <div className="w-16 h-16 rounded-full bg-[#542642] text-white flex items-center justify-center mx-auto">

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="32"
                            height="32"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M10 17l5-5-5-5" />
                            <path d="M15 12H3" />
                            <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
                        </svg>

                    </div>

                    <h1 className="text-2xl font-bold text-[#542642] mt-5">
                        Admin Login
                    </h1>

                    <p className="text-gray-500 text-sm mt-2">
                        Sign in to manage Women Business Club
                    </p>

                </div>

                <form onSubmit={handleLogin} className="space-y-5">

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError("");
                            }}
                            placeholder="Enter admin email"
                            required
                            autoComplete="username"
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#8b4565]"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setError("");
                            }}
                            placeholder="Enter password"
                            required
                            autoComplete="current-password"
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#8b4565]"
                        />
                    </div>

                    {/* Forgot Password Link */}
                    <div className="text-right -mt-2">
                        <a
                            href="/admin/forgot-password"
                            className="text-sm font-semibold text-[#8b4565] hover:text-[#542642] hover:underline"
                        >
                            Forgot Password?
                        </a>
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#542642] text-white py-3 rounded-lg font-semibold hover:bg-[#713653] transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading ? "Logging in..." : "Login as Admin"}
                    </button>

                </form>

                <div className="text-center mt-6">
                    <Link
                        href="/"
                        className="text-sm text-[#8b4565] hover:underline"
                    >
                        Back to Website
                    </Link>
                </div>

            </div>

        </div>
    );
}


"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        if (loading) return;

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch("/api/admin/forgot-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                setError(
                    result.message || "Unable to process your request."
                );
                return;
            }

            setSuccess(
                result.message ||
                "Your request has been received. Please check your email for further instructions."
            );

        } catch (error) {
            console.error("Admin Forgot Password Error:", error);

            setError(
                "Unable to connect to the server. Please try again."
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#faf6f8] flex items-center justify-center px-5 py-12">

            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

                <div className="text-center mb-8">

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
                            <rect x="3" y="5" width="18" height="14" rx="2" />
                            <path d="m3 7 9 6 9-6" />
                        </svg>

                    </div>

                    <h1 className="text-2xl font-bold text-[#542642] mt-5">
                        Forgot Password?
                    </h1>

                    <p className="text-gray-500 text-sm mt-2 leading-6">
                        Enter your registered admin email address.
                        We will send you a secure password reset link.
                    </p>

                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Admin Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value);
                                setError("");
                                setSuccess("");
                            }}
                            placeholder="Enter registered admin email"
                            required
                            autoComplete="email"
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#8b4565]"
                        />
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    {success && (
                        <div
                            role="status"
                            className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 leading-6"
                        >
                            {success}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#542642] text-white py-3 rounded-lg font-semibold hover:bg-[#713653] transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading
                            ? "Sending Reset Link..."
                            : "Send Password Reset Link"}
                    </button>

                </form>

                <div className="text-center mt-6">
                    <Link
                        href="/admin/login"
                        className="text-sm text-[#8b4565] hover:underline"
                    >
                        Back to Admin Login
                    </Link>
                </div>

            </div>

        </main>
    );
}

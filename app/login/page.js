
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function LoginPage() {
    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        setErrorMessage("");
        setIsSubmitting(true);

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                setErrorMessage(
                    result.message || "Invalid email or password."
                );
                return;
            }

            // Event registration se login aaya hai to Events page.
            // Normal login hai to Dashboard.
            const redirectTo = new URLSearchParams(
                window.location.search
            ).get("redirect");

            const destination =
                redirectTo === "/events"
                    ? "/events"
                    : "/dashboard";

            router.replace(destination);
            router.refresh();

        } catch (error) {
            console.error("Login Error:", error);

            setErrorMessage(
                "Unable to connect to the server. Please try again."
            );

        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#fffaf7] px-6 py-16">
                <div className="mx-auto max-w-md">
                    <div className="rounded-3xl border border-[#f0dfe7] bg-white p-8 shadow-xl sm:p-10">

                        <div className="mb-8 text-center">
                            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f8eaf0]">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="34"
                                    height="34"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#7c365d"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                                </svg>
                            </div>

                            <h1 className="text-3xl font-bold text-[#542642]">
                                Welcome Back!
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-[#84727b]">
                                Login to your Women Business Club account.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#542642]">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => {
                                        setEmail(event.target.value);
                                        setErrorMessage("");
                                    }}
                                    placeholder="Enter your email"
                                    required
                                    autoComplete="email"
                                    className="w-full rounded-xl border border-[#eadde3] bg-[#fffafc] px-4 py-3 outline-none transition focus:border-[#a4517c] focus:ring-2 focus:ring-[#a4517c]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#542642]">
                                    Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(event) => {
                                            setPassword(event.target.value);
                                            setErrorMessage("");
                                        }}
                                        placeholder="Enter your password"
                                        required
                                        autoComplete="current-password"
                                        className="w-full rounded-xl border border-[#eadde3] bg-[#fffafc] px-4 py-3 pr-16 outline-none transition focus:border-[#a4517c] focus:ring-2 focus:ring-[#a4517c]/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#8b486b] hover:text-[#542642]"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <div className="text-right">
                                <Link
                                    href="/forgot-password"
                                    className="text-sm font-semibold text-[#7c365d] hover:text-[#542642] hover:underline"
                                >
                                    Forgot Password?
                                </Link>
                            </div>

                            {errorMessage && (
                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {errorMessage}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full rounded-full bg-[#7c365d] py-4 font-semibold text-white shadow-lg shadow-[#7c365d]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#602746] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                            >
                                {isSubmitting
                                    ? "Logging In..."
                                    : "Login to Your Account →"}
                            </button>
                        </form>

                        <div className="my-7 border-t border-[#eee1e7]" />

                        <p className="text-center text-sm text-[#76656d]">
                            Don't have an account?{" "}
                            <Link
                                href="/register"
                                className="font-bold text-[#7c365d] hover:underline"
                            >
                                Join the Club
                            </Link>
                        </p>
                    </div>

                    <p className="mt-6 text-center text-xs text-[#93828a]">
                        By continuing, you agree to our{" "}
                        <Link
                            href="/terms"
                            className="text-[#7c365d] hover:underline"
                        >
                            Terms & Conditions
                        </Link>.
                    </p>
                </div>
            </main>

            <Footer />
        </>
    );
}

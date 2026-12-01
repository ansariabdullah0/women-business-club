
"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        setErrorMessage("");
        setSuccessMessage("");
        setIsSubmitting(true);

        try {
            const response = await fetch("/api/forgot-password", {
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
                setErrorMessage(
                    result.message || "Unable to process your request."
                );
                return;
            }

            setSuccessMessage(
                result.message ||
                "Your request has been received. Please check your email for further instructions."
            );

        } catch (error) {
            console.error("Forgot Password Error:", error);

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
                                    <rect
                                        x="3"
                                        y="5"
                                        width="18"
                                        height="14"
                                        rx="2"
                                    />
                                    <path d="m3 7 9 6 9-6" />
                                </svg>

                            </div>

                            <h1 className="text-3xl font-bold text-[#542642]">
                                Forgot Password?
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-[#84727b]">
                                Enter the email address you used to register
                                your Women Business Club account. We will
                                send you a password reset link.
                            </p>

                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6"
                        >

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[#542642]">
                                    Registered Email Address
                                </label>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => {
                                        setEmail(event.target.value);
                                        setErrorMessage("");
                                        setSuccessMessage("");
                                    }}
                                    placeholder="Enter your registered email"
                                    required
                                    autoComplete="email"
                                    className="w-full rounded-xl border border-[#eadde3] bg-[#fffafc] px-4 py-3 outline-none transition focus:border-[#a4517c] focus:ring-2 focus:ring-[#a4517c]/10"
                                />
                            </div>

                            {errorMessage && (
                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {errorMessage}
                                </div>
                            )}

                            {successMessage && (
                                <div
                                    role="status"
                                    className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-800"
                                >
                                    {successMessage}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full rounded-full bg-[#7c365d] py-4 font-semibold text-white shadow-lg shadow-[#7c365d]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#602746] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                            >
                                {isSubmitting
                                    ? "Sending Reset Link..."
                                    : "Send Password Reset Link →"}
                            </button>

                        </form>

                        <div className="my-7 border-t border-[#eee1e7]" />

                        <p className="text-center text-sm text-[#76656d]">
                            Remember your password?{" "}
                            <Link
                                href="/login"
                                className="font-bold text-[#7c365d] hover:underline"
                            >
                                Back to Login
                            </Link>
                        </p>

                    </div>

                </div>
            </main>

            <Footer />
        </>
    );
}

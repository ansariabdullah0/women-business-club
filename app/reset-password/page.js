
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ResetPasswordPage() {
    const router = useRouter();

    const [token, setToken] = useState("");
    const [tokenChecked, setTokenChecked] = useState(false);

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const receivedToken = params.get("token");

        if (receivedToken) {
            setToken(receivedToken);
        }

        setTokenChecked(true);
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        setErrorMessage("");
        setSuccessMessage("");

        if (!token) {
            setErrorMessage(
                "Invalid password reset link. Please request a new link."
            );
            return;
        }

        if (newPassword.length < 8) {
            setErrorMessage(
                "Password must contain at least 8 characters."
            );
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setErrorMessage(
                "Password is too long. Please use a shorter password."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMessage(
                "New password and confirm password do not match."
            );
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch("/api/reset-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    token,
                    newPassword,
                    confirmPassword,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                setErrorMessage(
                    result.message || "Unable to reset your password."
                );
                return;
            }

            setSuccessMessage(
                "Your password has been reset successfully. Redirecting to login..."
            );

            setNewPassword("");
            setConfirmPassword("");
            setToken("");

            // Automatically redirect to Member Login.
            setTimeout(() => {
                router.replace("/login");
            }, 2000);

        } catch (error) {
            console.error("Reset Password Error:", error);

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
                                        y="11"
                                        width="18"
                                        height="10"
                                        rx="2"
                                    />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    <path d="M12 15v2" />
                                </svg>
                            </div>

                            <h1 className="text-3xl font-bold text-[#542642]">
                                Reset Password
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-[#84727b]">
                                Create a new password for your Women Business Club account.
                            </p>

                        </div>

                        {!tokenChecked ? (
                            <p className="py-5 text-center text-sm text-[#84727b]">
                                Verifying password reset link...
                            </p>
                        ) : !token ? (
                            <div className="space-y-5">

                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                                >
                                    Invalid password reset link. Please request a new password reset link.
                                </div>

                                <Link
                                    href="/forgot-password"
                                    className="block w-full rounded-full bg-[#7c365d] py-4 text-center font-semibold text-white transition hover:bg-[#602746]"
                                >
                                    Request New Reset Link
                                </Link>

                            </div>
                        ) : (
                            <form
                                onSubmit={handleSubmit}
                                className="space-y-6"
                            >

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[#542642]">
                                        Enter New Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            type={showNewPassword ? "text" : "password"}
                                            value={newPassword}
                                            onChange={(event) => {
                                                setNewPassword(event.target.value);
                                                setErrorMessage("");
                                            }}
                                            placeholder="Enter new password"
                                            required
                                            minLength={8}
                                            autoComplete="new-password"
                                            className="w-full rounded-xl border border-[#eadde3] bg-[#fffafc] px-4 py-3 pr-16 outline-none transition focus:border-[#a4517c] focus:ring-2 focus:ring-[#a4517c]/10"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#8b486b] hover:text-[#542642]"
                                        >
                                            {showNewPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>

                                    <p className="mt-2 text-xs text-[#93828a]">
                                        Password must contain at least 8 characters.
                                    </p>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[#542642]">
                                        Confirm New Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={confirmPassword}
                                            onChange={(event) => {
                                                setConfirmPassword(event.target.value);
                                                setErrorMessage("");
                                            }}
                                            placeholder="Confirm new password"
                                            required
                                            autoComplete="new-password"
                                            className="w-full rounded-xl border border-[#eadde3] bg-[#fffafc] px-4 py-3 pr-16 outline-none transition focus:border-[#a4517c] focus:ring-2 focus:ring-[#a4517c]/10"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#8b486b] hover:text-[#542642]"
                                        >
                                            {showConfirmPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>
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
                                        className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
                                    >
                                        {successMessage}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting || Boolean(successMessage)}
                                    className="w-full rounded-full bg-[#7c365d] py-4 font-semibold text-white shadow-lg shadow-[#7c365d]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#602746] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                                >
                                    {isSubmitting
                                        ? "Updating Password..."
                                        : "Submit New Password →"}
                                </button>

                            </form>
                        )}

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

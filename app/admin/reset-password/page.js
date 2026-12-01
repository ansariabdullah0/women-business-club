
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminResetPassword() {
    const router = useRouter();

    const [token, setToken] = useState("");
    const [tokenChecked, setTokenChecked] = useState(false);

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const receivedToken = params.get("token");

        if (receivedToken) {
            setToken(receivedToken);
        }

        setTokenChecked(true);
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();

        if (loading) return;

        setError("");
        setSuccess("");

        if (!token) {
            setError(
                "Invalid password reset link. Please request a new link."
            );
            return;
        }

        if (newPassword.length < 8) {
            setError(
                "Password must contain at least 8 characters."
            );
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setError(
                "Password is too long. Please use a shorter password."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setError(
                "New password and confirm password do not match."
            );
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/admin/reset-password", {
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
                setError(
                    result.message || "Unable to reset your password."
                );
                return;
            }

            setSuccess(
                "Admin password reset successfully. Redirecting to Admin Login..."
            );

            setNewPassword("");
            setConfirmPassword("");
            setToken("");

            setTimeout(() => {
                router.replace("/admin/login");
            }, 2000);

        } catch (error) {
            console.error("Admin Reset Password Error:", error);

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

                    <h1 className="text-2xl font-bold text-[#542642] mt-5">
                        Reset Admin Password
                    </h1>

                    <p className="text-gray-500 text-sm mt-2 leading-6">
                        Create a new password for your Admin account.
                    </p>

                </div>

                {!tokenChecked ? (
                    <p className="text-center text-sm text-gray-500 py-5">
                        Verifying password reset link...
                    </p>
                ) : !token ? (

                    <div className="space-y-5">

                        <div
                            role="alert"
                            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            Invalid password reset link. Please request a new link.
                        </div>

                        <Link
                            href="/admin/forgot-password"
                            className="block w-full bg-[#542642] text-white py-3 rounded-lg font-semibold text-center hover:bg-[#713653] transition"
                        >
                            Request New Reset Link
                        </Link>

                    </div>

                ) : (

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Enter New Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showNewPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(event) => {
                                        setNewPassword(event.target.value);
                                        setError("");
                                    }}
                                    placeholder="Enter new password"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-16 outline-none focus:border-[#8b4565]"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#8b4565]"
                                >
                                    {showNewPassword ? "Hide" : "Show"}
                                </button>
                            </div>

                            <p className="text-xs text-gray-500 mt-2">
                                Password must contain at least 8 characters.
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Confirm New Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(event) => {
                                        setConfirmPassword(event.target.value);
                                        setError("");
                                    }}
                                    placeholder="Confirm new password"
                                    required
                                    autoComplete="new-password"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-16 outline-none focus:border-[#8b4565]"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#8b4565]"
                                >
                                    {showConfirmPassword ? "Hide" : "Show"}
                                </button>
                            </div>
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
                                className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
                            >
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading || Boolean(success)}
                            className="w-full bg-[#542642] text-white py-3 rounded-lg font-semibold hover:bg-[#713653] transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading
                                ? "Updating Password..."
                                : "Submit New Password"}
                        </button>

                    </form>
                )}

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

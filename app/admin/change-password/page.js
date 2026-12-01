
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminChangePassword() {
    const router = useRouter();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        setError("");
        setSuccess("");

        if (newPassword.length < 8) {
            setError("New password must contain at least 8 characters.");
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setError("New password is too long. Please use a shorter password.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New password and confirm password do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/admin/change-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                    confirmPassword,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                setError(
                    result.message || "Unable to change your password."
                );
                return;
            }

            setSuccess(
                "Admin password changed successfully. Redirecting to Admin Login..."
            );

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            // The API has cleared the old admin session cookie.
            setTimeout(() => {
                router.replace("/admin/login");
                router.refresh();
            }, 2000);

        } catch (error) {
            console.error("Admin Change Password Error:", error);

            setError(
                "Unable to connect to the server. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    const passwordField = (
        label,
        value,
        setValue,
        visible,
        setVisible,
        placeholder
    ) => (
        <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            <div className="relative">
                <input
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={(event) => {
                        setValue(event.target.value);
                        setError("");
                    }}
                    placeholder={placeholder}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-16 outline-none transition focus:border-[#8b4565]"
                />

                <button
                    type="button"
                    onClick={() => setVisible(!visible)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#8b4565] hover:text-[#542642]"
                >
                    {visible ? "Hide" : "Show"}
                </button>
            </div>
        </div>
    );

    return (
        <div className="mx-auto max-w-2xl space-y-8">

            <div>
                <p className="text-sm font-semibold text-[#a34f75]">
                    ADMIN SECURITY
                </p>

                <h1 className="mt-1 text-3xl font-bold text-[#512d40]">
                    Change Password
                </h1>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    Update your admin account password to keep
                    Women Business Club secure.
                </p>
            </div>

            <div className="rounded-2xl border border-[#f0dfe7] bg-white p-6 shadow-sm sm:p-8">

                <div className="mb-7 flex items-center gap-4 border-b border-gray-100 pb-6">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f8eaf0] text-[#7c365d]">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="25"
                            height="25"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect x="3" y="10" width="18" height="11" rx="2" />
                            <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                            <path d="M12 14v3" />
                        </svg>
                    </div>

                    <div>
                        <h2 className="font-bold text-[#542642]">
                            Password Security
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            Use a password that is different from your old password.
                        </p>
                    </div>

                </div>

                <form onSubmit={handleSubmit} className="space-y-6">

                    {passwordField(
                        "Current Password",
                        currentPassword,
                        setCurrentPassword,
                        showCurrentPassword,
                        setShowCurrentPassword,
                        "Enter your current password"
                    )}

                    {passwordField(
                        "New Password",
                        newPassword,
                        setNewPassword,
                        showNewPassword,
                        setShowNewPassword,
                        "Enter your new password"
                    )}

                    <p className="-mt-4 text-xs text-gray-500">
                        New password must contain at least 8 characters.
                    </p>

                    {passwordField(
                        "Confirm New Password",
                        confirmPassword,
                        setConfirmPassword,
                        showConfirmPassword,
                        setShowConfirmPassword,
                        "Confirm your new password"
                    )}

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

                    <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-6">

                        <button
                            type="submit"
                            disabled={loading || Boolean(success)}
                            className="flex-1 rounded-lg bg-[#542642] px-5 py-3 font-semibold text-white transition hover:bg-[#713653] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading
                                ? "Updating Password..."
                                : "Change Password"}
                        </button>

                        <Link
                            href="/admin"
                            className="rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            Cancel
                        </Link>

                    </div>

                </form>
            </div>

            <p className="text-xs leading-5 text-gray-500">
                For security, changing your admin password will sign out
                your account from existing sessions. You will need to
                log in again using your new password.
            </p>

        </div>
    );
}

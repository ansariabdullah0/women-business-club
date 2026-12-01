
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ChangePasswordPage() {
    const router = useRouter();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        setErrorMessage("");
        setSuccessMessage("");

        if (newPassword.length < 8) {
            setErrorMessage(
                "New password must contain at least 8 characters."
            );
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setErrorMessage(
                "New password is too long. Please use a shorter password."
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
            const response = await fetch("/api/change-password", {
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
                setErrorMessage(
                    result.message || "Unable to change your password."
                );
                return;
            }

            setSuccessMessage(
                "Password changed successfully. Redirecting to login..."
            );

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            // API has cleared the old login cookie.
            setTimeout(() => {
                router.replace("/login");
                router.refresh();
            }, 2000);

        } catch (error) {
            console.error("Change Password Error:", error);

            setErrorMessage(
                "Unable to connect to the server. Please try again."
            );

        } finally {
            setIsSubmitting(false);
        }
    };

    const passwordField = (
        label,
        value,
        setValue,
        showPassword,
        setShowPassword,
        placeholder
    ) => (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[#542642]">
                {label}
            </label>

            <div className="relative">
                <input
                    type={showPassword ? "text" : "password"}
                    value={value}
                    onChange={(event) => {
                        setValue(event.target.value);
                        setErrorMessage("");
                    }}
                    placeholder={placeholder}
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
    );

    return (
        <div className="mx-auto max-w-2xl space-y-8">

            <div>
                <p className="text-sm font-semibold text-[#a34f75]">
                    ACCOUNT SECURITY
                </p>

                <h1 className="mt-1 text-3xl font-bold text-[#512d40]">
                    Change Password
                </h1>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    Update your account password regularly to help keep
                    your Women Business Club account secure.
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
                            Your new password must be at least 8 characters.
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

                    {passwordField(
                        "Confirm New Password",
                        confirmPassword,
                        setConfirmPassword,
                        showConfirmPassword,
                        setShowConfirmPassword,
                        "Confirm your new password"
                    )}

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

                    <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-6">

                        <button
                            type="submit"
                            disabled={isSubmitting || Boolean(successMessage)}
                            className="flex-1 rounded-full bg-[#7c365d] px-5 py-3 font-semibold text-white shadow-lg shadow-[#7c365d]/15 transition hover:bg-[#602746] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting
                                ? "Updating Password..."
                                : "Change Password"}
                        </button>

                        <Link
                            href="/dashboard"
                            className="rounded-full border border-[#eadde3] px-5 py-3 text-center text-sm font-semibold text-[#7c365d] transition hover:bg-[#fff6fa]"
                        >
                            Cancel
                        </Link>

                    </div>
                </form>
            </div>

            <p className="text-xs leading-5 text-gray-500">
                For your security, changing your password will sign out
                your account from existing sessions. You will need to
                log in again using your new password.
            </p>

        </div>
    );
}

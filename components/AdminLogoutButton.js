
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogoutButton() {
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogout() {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/logout", {
                method: "POST"
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Logout failed.");
            }

            router.replace("/admin-login");
            router.refresh();

        } catch (error) {
            setError(error.message || "Something went wrong.");
            setLoading(false);
        }
    }

    return (
        <div>
            <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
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
                    aria-hidden="true"
                >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <path d="M16 17l5-5-5-5" />
                    <path d="M21 12H9" />
                </svg>

                {loading ? "Logging out..." : "Logout"}
            </button>

            {error && (
                <p className="mt-2 px-3 text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}

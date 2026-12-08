
"use client";

import { useEffect, useState } from "react";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

function formatDate(value) {
    if (!value) return "Not provided";

    const date = new Date(
        /^\d{4}-\d{2}-\d{2}$/.test(value)
            ? `${value}T00:00:00`
            : value
    );

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

export default function AdminEventGalleryPage() {
    const [events, setEvents] = useState([]);
    const [selectedEventId, setSelectedEventId] = useState("");
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [description, setDescription] = useState("");
    const [isPublished, setIsPublished] = useState(true);

    const [loading, setLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [deletingPhotoId, setDeletingPhotoId] = useState("");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");
    const [loadError, setLoadError] = useState("");

    const selectedEvent = events.find(
        (event) => event.eventId === selectedEventId
    );

    // LOAD COMPLETED EVENTS AND EXISTING ALBUMS
    const loadGallery = async () => {
        try {
            setLoadError("");

            const response = await fetch("/api/admin/event-gallery", {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load event photos."
                );
            }

            const list = Array.isArray(data.events)
                ? data.events
                : [];

            setEvents(list);

            const selected = list.find(
                (event) => event.eventId === selectedEventId
            ) || list[0];

            if (selected) {
                setSelectedEventId(selected.eventId);
                setDescription(selected.description || "");
                setIsPublished(selected.isPublished !== false);
            } else {
                setSelectedEventId("");
                setDescription("");
                setIsPublished(true);
            }
        } catch (error) {
            console.error("Admin gallery load error:", error);
            setLoadError(
                error.message || "Unable to load event photos."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadGallery();
        // Initial page load only.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // SELECT COMPLETED EVENT
    const handleEventChange = (eventId) => {
        setSelectedEventId(eventId);
        setSelectedFiles([]);
        setMessage("");

        const event = events.find(
            (item) => item.eventId === eventId
        );

        setDescription(event?.description || "");
        setIsPublished(event?.isPublished !== false);
    };

    const showFeedback = (text, type = "success") => {
        setMessage(text);
        setMessageType(type);
    };

    // SELECT MULTIPLE PHOTOS
    const handleFileChange = (e) => {
        const files = Array.from(e.target.files || []);
        e.target.value = "";

        const validFiles = [];
        const errors = [];

        files.forEach((file) => {
            if (!ALLOWED_TYPES.includes(file.type)) {
                errors.push(`${file.name}: Unsupported format.`);
                return;
            }

            if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
                errors.push(`${file.name}: Image must be 5 MB or less.`);
                return;
            }

            validFiles.push(file);
        });

        setSelectedFiles((current) => [
            ...current,
            ...validFiles,
        ]);

        if (errors.length > 0) {
            showFeedback(errors.join(" "), "error");
        } else if (validFiles.length > 0) {
            showFeedback(
                `${validFiles.length} photo(s) selected.`
            );
        }
    };

    const removeSelectedFile = (index) => {
        setSelectedFiles((current) =>
            current.filter((_, fileIndex) => fileIndex !== index)
        );
    };

    // UPLOAD MULTIPLE PHOTOS
    // The API accepts one image per request, so uploads run sequentially.
    const uploadPhotos = async () => {
        if (!selectedEvent) {
            showFeedback("Please select a completed event.", "error");
            return;
        }

        if (selectedFiles.length === 0) {
            showFeedback("Please select at least one photo.", "error");
            return;
        }

        setIsUploading(true);
        setMessage("");

        let uploadedCount = 0;
        const failedFiles = [];

        try {
            for (const file of selectedFiles) {
                const formData = new FormData();

                formData.append("eventId", selectedEvent.eventId);
                formData.append("description", description.trim());
                formData.append("image", file);

                try {
                    const response = await fetch(
                        "/api/admin/event-gallery",
                        {
                            method: "POST",
                            body: formData,
                        }
                    );

                    const data = await response.json();

                    if (!response.ok || !data.success) {
                        throw new Error(
                            data.message || "Upload failed."
                        );
                    }

                    uploadedCount++;
                } catch (error) {
                    failedFiles.push(
                        `${file.name}: ${error.message}`
                    );
                }
            }

            setSelectedFiles([]);
            await loadGallery();

            if (failedFiles.length === 0) {
                showFeedback(
                    `${uploadedCount} photo(s) uploaded and published successfully.`
                );
            } else {
                showFeedback(
                    `${uploadedCount} photo(s) uploaded. Some photos failed: ${failedFiles.join(" | ")}`,
                    "error"
                );
            }
        } catch (error) {
            showFeedback(
                error.message || "Unable to upload photos.",
                "error"
            );
        } finally {
            setIsUploading(false);
        }
    };

    // SAVE ALBUM DESCRIPTION AND PUBLICATION STATUS
    const saveAlbum = async () => {
        if (!selectedEvent) return;

        if (selectedEvent.photoCount === 0) {
            showFeedback(
                "Upload at least one photo before managing this album.",
                "error"
            );
            return;
        }

        setIsSaving(true);
        setMessage("");

        try {
            const response = await fetch(
                "/api/admin/event-gallery",
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        eventId: selectedEvent.eventId,
                        description: description.trim(),
                        isPublished,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to update album."
                );
            }

            await loadGallery();

            showFeedback(
                data.message || "Album updated successfully."
            );
        } catch (error) {
            showFeedback(
                error.message || "Unable to update album.",
                "error"
            );
        } finally {
            setIsSaving(false);
        }
    };

    // DELETE UPLOADED PHOTO
    const deletePhoto = async (photo) => {
        if (!selectedEvent) return;

        const confirmed = window.confirm(
            "Are you sure you want to permanently remove this photo? This action cannot be undone."
        );

        if (!confirmed) return;

        setDeletingPhotoId(photo.id);
        setMessage("");

        try {
            const response = await fetch(
                "/api/admin/event-gallery",
                {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        eventId: selectedEvent.eventId,
                        photoId: photo.id,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to remove photo."
                );
            }

            await loadGallery();

            showFeedback(
                data.message || "Photo removed successfully."
            );
        } catch (error) {
            showFeedback(
                error.message || "Unable to remove photo.",
                "error"
            );
        } finally {
            setDeletingPhotoId("");
        }
    };

    const totalPhotos = events.reduce(
        (total, event) => total + (event.photoCount || 0),
        0
    );

    const albumsWithPhotos = events.filter(
        (event) => event.photoCount > 0
    ).length;

    return (
        <div className="space-y-8">

            {/* PAGE HEADING */}
            <div>
                <h1 className="text-2xl font-bold text-[#542642]">
                    Add Event Photos
                </h1>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    Upload and manage photographs from completed
                    Women Business Club events.
                </p>
            </div>

            {/* FEEDBACK */}
            {message && (
                <div
                    role="status"
                    className={`rounded-lg p-4 text-sm font-medium ${messageType === "error"
                        ? "bg-red-50 text-red-700"
                        : "bg-green-50 text-green-700"
                        }`}
                >
                    {message}
                </div>
            )}

            {/* LOAD ERROR */}
            {loadError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                    <p className="text-sm font-semibold text-red-700">
                        {loadError}
                    </p>

                    <button
                        type="button"
                        onClick={loadGallery}
                        className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* SUMMARY */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#ead7e0] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Completed Events
                    </p>

                    <p className="mt-2 text-3xl font-bold text-[#542642]">
                        {events.length}
                    </p>
                </div>

                <div className="rounded-xl border border-[#ead7e0] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Uploaded Photos
                    </p>

                    <p className="mt-2 text-3xl font-bold text-[#a34f75]">
                        {totalPhotos}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                        Across {albumsWithPhotos} event album(s)
                    </p>
                </div>
            </div>

            {/* SELECT COMPLETED EVENT */}
            <section className="rounded-xl border border-[#ead7e0] bg-white p-5 shadow-sm sm:p-7">

                <div className="mb-5">
                    <h2 className="text-lg font-bold text-[#542642]">
                        Select Completed Event
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Choose an event to view its album or upload new photos.
                    </p>
                </div>

                {loading ? (
                    <p className="py-6 text-sm text-gray-500">
                        Loading completed events...
                    </p>
                ) : events.length > 0 ? (
                    <>
                        <label
                            htmlFor="completedEvent"
                            className="mb-2 block text-sm font-semibold text-gray-700"
                        >
                            Event Name
                        </label>

                        <select
                            id="completedEvent"
                            value={selectedEventId}
                            onChange={(e) =>
                                handleEventChange(e.target.value)
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-[#542642] focus:ring-2 focus:ring-[#542642]/10"
                        >
                            {events.map((event) => (
                                <option
                                    key={event.eventId}
                                    value={event.eventId}
                                >
                                    {event.title} - {formatDate(event.date)}
                                    {event.photoCount > 0
                                        ? ` (${event.photoCount} photos)`
                                        : " (No photos yet)"}
                                </option>
                            ))}
                        </select>
                    </>
                ) : (
                    <div className="rounded-xl border border-dashed border-[#d9bdcb] bg-[#fffaf7] p-8 text-center">
                        <h3 className="font-semibold text-[#542642]">
                            No Completed Events Available
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            Completed and non-cancelled events will
                            automatically appear here after their event date.
                        </p>
                    </div>
                )}
            </section>

            {selectedEvent && (
                <>
                    {/* EVENT DETAILS */}
                    <section className="rounded-xl border border-[#ead7e0] bg-white p-5 shadow-sm sm:p-7">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-[#a34f75]">
                                    Selected Event
                                </p>

                                <h2 className="mt-2 text-xl font-bold text-[#542642]">
                                    {selectedEvent.title}
                                </h2>

                                <p className="mt-2 text-sm text-gray-600">
                                    {selectedEvent.type || "Event"} ·{" "}
                                    {formatDate(selectedEvent.date)}
                                </p>

                                <p className="mt-1 text-sm text-gray-500">
                                    {selectedEvent.time || "Time not provided"}
                                    {" · "}
                                    {selectedEvent.location || "Venue not provided"}
                                </p>
                            </div>

                            <span className="w-fit rounded-full bg-green-100 px-4 py-2 text-xs font-bold text-green-700">
                                COMPLETED EVENT
                            </span>
                        </div>
                    </section>

                    {/* UPLOAD PHOTOS */}
                    <section className="rounded-xl border border-[#ead7e0] bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-5">
                            <h2 className="text-lg font-bold text-[#542642]">
                                Upload Event Photos
                            </h2>

                            <p className="mt-1 text-sm leading-6 text-gray-500">
                                Select multiple photographs from this event.
                                Each image must be JPG, PNG or WEBP and
                                maximum 5 MB.
                            </p>
                        </div>

                        <label
                            htmlFor="eventPhotos"
                            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#d9bdcb] bg-[#fffaf7] px-5 py-10 text-center transition hover:border-[#a34f75] hover:bg-[#fdf3f7]"
                        >
                            <svg
                                width="38"
                                height="38"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="text-[#8b4565]"
                            >
                                <path d="M12 16V4" />
                                <path d="m7 9 5-5 5 5" />
                                <path d="M20 16.5v2A2.5 2.5 0 0 1 17.5 21h-11A2.5 2.5 0 0 1 4 18.5v-2" />
                            </svg>

                            <span className="mt-4 text-sm font-bold text-[#542642]">
                                Choose Event Photos
                            </span>

                            <span className="mt-2 text-xs text-gray-500">
                                You can select multiple images at once.
                            </span>

                            <span className="mt-3 rounded-lg bg-[#542642] px-5 py-2.5 text-xs font-semibold text-white">
                                Browse Files
                            </span>

                            <input
                                id="eventPhotos"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                onChange={handleFileChange}
                                disabled={isUploading}
                                className="sr-only"
                            />
                        </label>

                        {/* SELECTED FILES */}
                        {selectedFiles.length > 0 && (
                            <div className="mt-5">
                                <div className="mb-3 flex items-center justify-between gap-3">
                                    <h3 className="text-sm font-bold text-[#542642]">
                                        Selected Photos ({selectedFiles.length})
                                    </h3>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedFiles([])}
                                        disabled={isUploading}
                                        className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
                                    >
                                        Clear Selection
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    {selectedFiles.map((file, index) => (
                                        <div
                                            key={`${file.name}-${index}`}
                                            className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-gray-800">
                                                    {file.name}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeSelectedFile(index)
                                                }
                                                disabled={isUploading}
                                                aria-label={`Remove ${file.name}`}
                                                className="shrink-0 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={uploadPhotos}
                                    disabled={isUploading}
                                    className="mt-5 w-full rounded-lg bg-[#542642] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#713653] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                >
                                    {isUploading
                                        ? "Uploading Photos..."
                                        : `Upload ${selectedFiles.length} Photo(s)`}
                                </button>

                                {isUploading && (
                                    <p className="mt-3 text-xs text-[#8b4565]">
                                        Please keep this page open while photos upload.
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    {/* ALBUM SETTINGS */}
                    {selectedEvent.photoCount > 0 && (
                        <section className="rounded-xl border border-[#ead7e0] bg-white p-5 shadow-sm sm:p-7">
                            <h2 className="text-lg font-bold text-[#542642]">
                                Album Details & Publishing
                            </h2>

                            <div className="mt-5">
                                <label
                                    htmlFor="eventHighlights"
                                    className="mb-2 block text-sm font-semibold text-gray-700"
                                >
                                    Event Highlights / Description
                                </label>

                                <textarea
                                    id="eventHighlights"
                                    rows={4}
                                    maxLength={1000}
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    placeholder="Write a short description about this completed event..."
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#542642]"
                                />

                                <p className="mt-1 text-right text-xs text-gray-400">
                                    {description.length}/1000
                                </p>
                            </div>

                            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-lg border border-[#ead7e0] bg-[#fffaf7] p-4">
                                <input
                                    type="checkbox"
                                    checked={isPublished}
                                    onChange={(e) =>
                                        setIsPublished(e.target.checked)
                                    }
                                    className="mt-1 h-4 w-4 accent-[#542642]"
                                />

                                <span>
                                    <span className="block text-sm font-semibold text-[#542642]">
                                        Publish this event album publicly
                                    </span>

                                    <span className="mt-1 block text-xs leading-5 text-gray-500">
                                        When enabled, visitors can view this
                                        album on the website Gallery page.
                                    </span>
                                </span>
                            </label>

                            <div className="mt-5 flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    onClick={saveAlbum}
                                    disabled={isSaving || isUploading}
                                    className="rounded-lg bg-[#542642] px-6 py-3 text-sm font-semibold text-white hover:bg-[#713653] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isSaving
                                        ? "Saving..."
                                        : "Save Album Settings"}
                                </button>

                                <span
                                    className={`rounded-full px-3 py-2 text-xs font-semibold ${selectedEvent.isPublished
                                        ? "bg-green-100 text-green-700"
                                        : "bg-gray-100 text-gray-600"
                                        }`}
                                >
                                    {selectedEvent.isPublished
                                        ? "Published"
                                        : "Hidden from Public"}
                                </span>
                            </div>
                        </section>
                    )}

                    {/* EXISTING PHOTOS */}
                    <section className="rounded-xl border border-[#ead7e0] bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                            <div>
                                <h2 className="text-lg font-bold text-[#542642]">
                                    Manage Event Photos
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    View existing photographs and remove
                                    unwanted photos.
                                </p>
                            </div>

                            <span className="text-sm font-semibold text-[#a34f75]">
                                {selectedEvent.photoCount} Photos
                            </span>
                        </div>

                        {selectedEvent.photos.length > 0 ? (
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {selectedEvent.photos.map((photo) => (
                                    <article
                                        key={photo.id}
                                        className="overflow-hidden rounded-xl border border-[#ead7e0] bg-white"
                                    >
                                        <div className="relative h-56 bg-[#f8edf2]">
                                            <img
                                                src={photo.url}
                                                alt={`${selectedEvent.title} event photograph`}
                                                loading="lazy"
                                                className="h-full w-full object-cover"
                                            />

                                            {photo.legacy && (
                                                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#542642] shadow">
                                                    Previous Event Photo
                                                </span>
                                            )}
                                        </div>

                                        <div className="p-4">
                                            <p className="truncate text-xs text-gray-500">
                                                {photo.legacy
                                                    ? "Previously uploaded event image"
                                                    : "Event gallery photograph"}
                                            </p>

                                            <p className="mt-2 text-xs text-gray-400">
                                                {photo.uploadedAt
                                                    ? formatDate(photo.uploadedAt)
                                                    : "Upload date unavailable"}
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    deletePhoto(photo)
                                                }
                                                disabled={
                                                    Boolean(deletingPhotoId) ||
                                                    isUploading
                                                }
                                                className="mt-4 w-full rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {deletingPhotoId === photo.id
                                                    ? "Removing..."
                                                    : "Remove Photo"}
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-[#d9bdcb] bg-[#fffaf7] p-10 text-center">
                                <h3 className="font-semibold text-[#542642]">
                                    No Photos Uploaded Yet
                                </h3>

                                <p className="mt-2 text-sm text-gray-500">
                                    Select photos above and upload them
                                    to create this event's album.
                                </p>
                            </div>
                        )}
                    </section>
                </>
            )}

            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm font-semibold text-blue-800">
                    Photo management information
                </p>

                <p className="mt-1 text-xs leading-6 text-blue-700">
                    Photos are stored in Cloudinary and their event
                    information is stored in MongoDB. Removing an uploaded
                    photo also requests deletion from Cloudinary.
                    Only published albums should be visible to public visitors.
                </p>
            </div>
        </div>
    );
}


"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateSessionForm() {
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        setError("");

        if (!title.trim() || !description.trim()) {
            setError("Title and description are required");
            return;
        }

        setIsSubmitting(true);


        // Send a POST request to the backend to create a new session
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/sessions`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        title: title.trim(),
                        description: description.trim()
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Failed to create session");
            }

            setTitle("");
            setDescription("");


            // Refresh the page to show the new session
            router.refresh();
        } catch (error) {
            setError("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-lg border p-6"
        >
            <h2 className="mb-4 text-xl font-semibold">
                Create New Session
            </h2>

            <div className="mb-4">
                <label htmlFor="title" className="block mb-2">
                    Session Title
                </label>

                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Fixing JWT Authentication"
                    className="w-full rounded-lg border p-3"
                    required
                />
            </div>

            <div className="mb-4">
                <label htmlFor="description" className="block mb-2">
                    Description
                </label>

                <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What are you working on?"
                    className="w-full rounded-lg border p-3"
                    rows={4}
                    required
                />
            </div>

            {error && (
                <p className="mb-4 text-sm text-red-500">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
            >
                {isSubmitting ? "Creating..." : "Create Session"}
            </button>
        </form>
    );
}

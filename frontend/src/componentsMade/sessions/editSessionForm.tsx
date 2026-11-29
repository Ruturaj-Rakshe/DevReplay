"use client";

import { useState } from "react";
import type { EditSessionFormProps } from "@/types/session.types";
import { useRouter } from "next/navigation";
import type { SubmitEvent } from "react";


export default function EditSessionForm({ session }: EditSessionFormProps) {

    const [title, setTitle] = useState(session.title);

    const [description, setDescription] = useState(session.description);

    const [status, setStatus] = useState(session.status);

    const router = useRouter();

    const [saveError, setSaveError] = useState("");

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setSaveError("");

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/sessions/${session.id}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ title, description, status }),
                },
            );

            if (!response.ok) {
                setSaveError(`Could not save changes (${response.status}).`);
                return;
            }
            router.refresh();
        } catch {
            setSaveError("Could not reach the backend.");
        }
    }

    return (
        <form className="mt-6 rounded-lg border p-6" onSubmit={handleSubmit}>
            <h2 className="mb-4 text-xl font-semibold">
                Edit Session
            </h2>

            <div className="mb-4">
                <label htmlFor="title" className="mb-2 block">
                    Title
                </label>

                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-lg border p-3"
                />
            </div>

            <div className="mb-4">
                <label htmlFor="description" className="mb-2 block">
                    Description
                </label>

                <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    rows={4}
                />
            </div>

            <div className="mb-4">
                <label htmlFor="status" className="mb-2 block">
                    Status
                </label>

                <select
                    id="status"
                    value={status}
                    onChange={(e) => {
                        const value = e.target.value;

                        if (value === "in-progress" || value === "completed") {
                            setStatus(value);
                        }
                    }}
                    className="w-full rounded-lg border p-3"
                >
                    <option value="in-progress">
                        In Progress
                    </option>

                    <option value="completed">
                        Completed
                    </option>
                </select>
            </div>

            {saveError && <p role="alert">{saveError}</p>}

            <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-white"
            >
                Save Changes
            </button>
        </form>
    );
}

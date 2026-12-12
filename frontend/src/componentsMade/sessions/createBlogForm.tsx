
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MagneticButton } from "@/components/motion/button/magnetic";
import { createBlog } from '@/libImade/blogs';

export default function CreateBlogForm({ onCreated }: { onCreated?: () => void } = {}) {
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if(isSubmitting) return;

    setError("");

    if (!title.trim() || !content.trim()) {
        setError("Title and content are required");
        return;
    }

    setIsSubmitting(true);

    try {
        await createBlog(title.trim(), content.trim());

        setTitle("");
        setContent("");

        router.refresh();
        onCreated?.();

    } catch (error) {
        setError("Something went wrong. Please try again.");
    } finally {
        setIsSubmitting(false);
    }
}

    return (
        <form
            onSubmit={handleSubmit}
            className="grid gap-4"
        >
            <h2 id="create-blog-title" className="text-xl font-semibold">
                Create New Blog Post
            </h2>

            <div>
                <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
                    Blog Title
                </label>

                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Fixing JWT Authentication"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-emerald-600"
                    required
                />
            </div>

            <div>
                <label htmlFor="content" className="mb-1.5 block text-sm font-medium">
                    Content
                </label>

                <textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your blog post here..."
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-emerald-600"
                    rows={4}
                    required
                />
            </div>

            {error && (
                <p className="text-sm text-destructive" role="alert">
                    {error}
                </p>
            )}

            <MagneticButton
                type="submit"
                magneticClassName="w-fit"
                disabled={isSubmitting}
                className="w-fit rounded-full bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200"
            >
                {isSubmitting ? "Creating..." : "Create Blog Post"}
            </MagneticButton>
        </form>
    );
}


import { hasSessionCookie, serverApiFetch } from "@/libImade/api";
import { notFound, redirect } from "next/navigation";
import type { Blog } from "@/types/blog.types";
import BlogEditor from "@/componentsMade/blogs/BlogEditor";
import { Suspense } from "react";
async function fetchABlog(blogId: number): Promise<Blog> {
    const response = await serverApiFetch(
        `/api/blogs/${blogId}`
    );

    if (response.status === 401) {
        redirect("/login");
    }

    if (response.status === 404) {
        notFound();
    }

    if (!response.ok) {
        throw new Error("Failed to retrieve blog");
    }

    return response.json();
}

export default async function BlogDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    if (!(await hasSessionCookie())) {
        redirect("/login");
    }

    const { id } = await params;

    const blogId = Number(id);

    if (!Number.isSafeInteger(blogId) || blogId <= 0) {
        notFound();
    }

    const blog = await fetchABlog(blogId);

    return (
        <main className="min-h-screen">
            <Suspense fallback={<p>Loading editor...</p>}>
                <BlogEditor key={blog.id} blog={blog} />
            </Suspense>
        </main>
    );
}

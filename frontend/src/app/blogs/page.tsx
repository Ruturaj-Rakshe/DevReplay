
import { TransitionLink as Link } from "@/components/ui/page-transition";
import { hasSessionCookie, serverApiFetch } from "@/libImade/api";
import { redirect } from "next/navigation";
import type { Blog } from "@/types/blog.types";

async function fetchBlogs(): Promise<Blog[]> {
    const response = await serverApiFetch("/api/blogs");

    if (response.status === 401) {
        redirect("/login");
    }

    if (!response.ok) {
        throw new Error("Failed to retrieve blogs");
    }

    return response.json();
}

export default async function BlogsPage() {
    if (!(await hasSessionCookie())) {
        redirect("/login");
    }

    const blogs = await fetchBlogs();

    return (
        <main className="mx-auto max-w-4xl px-4 py-10">
            <div className="mb-8 flex items-center justify-between">
                <h1 className="text-3xl font-bold">
                    My Blogs
                </h1>

                <Link
                    href="/blogs/new"
                    className="rounded-lg bg-emerald-800 px-4 py-2 text-white"
                >
                    + New Blog
                </Link>
            </div>

            {blogs.length === 0 ? (
                <div>
                    <p className="text-muted-foreground">
                        You haven't written any blogs yet.
                    </p>

                    <Link
                        href="/blogs/new"
                        className="mt-4 inline-block underline"
                    >
                        Write your first blog
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {blogs.map((blog) => (
                        <Link
                            key={blog.id}
                            href={`/blogs/${blog.id}`}
                            className="rounded-lg border border-border p-5 transition hover:bg-muted"
                        >
                            <h2 className="text-lg font-semibold">
                                {blog.title}
                            </h2>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Last updated:{" "}
                                {new Date(blog.updatedAt).toLocaleDateString("en-IN")}
                            </p>
                        </Link>
                    ))}
                </div>
            )}
        </main>
    );
}

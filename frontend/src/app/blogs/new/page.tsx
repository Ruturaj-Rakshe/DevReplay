
import BlogEditor from "@/componentsMade/blogs/BlogEditor";
import { hasSessionCookie } from "@/libImade/api";
import { redirect } from "next/navigation";

export default async function CreateBlogPage() {
    if (!(await hasSessionCookie())) {
        redirect("/login");
    }

    return (
        <main className="min-h-screen">
            <BlogEditor />
        </main>
    );
}

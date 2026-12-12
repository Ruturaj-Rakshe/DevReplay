
export async function createBlog(title: string, content: string) {
    const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/blogs`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                title,
                content,
            }),
        }
    );

    if (!response.ok) {
        throw new Error("Failed to create blog");
    }

    return response.json();
}



export async function updateBlog(
    blogId: number,
    title: string,
    content: string
) {
    const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/blogs/${blogId}`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                title,
                content,
            }),
        }
    );

    if (!response.ok) {
        throw new Error("Failed to update blog");
    }

    return response.json();
}


export async function deleteBlog(blogId: number): Promise<void> {
    const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/blogs/${blogId}`,
        {
            method: "DELETE",
            credentials: "include",
        }
    );

    if (!response.ok) {
        throw new Error("Failed to delete blog");
    }
}


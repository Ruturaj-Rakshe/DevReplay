export async function createSession(
    title: string,
    description: string
) {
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

    return response.json();
}
import "server-only";
import { cookies } from "next/headers";

const API_BASE_URL = process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL;

export async function serverApiFetch(path: string, options: RequestInit = {}) {
    if (!API_BASE_URL) {
        throw new Error("API base URL is missing");
    }

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("connect.sid");

    const headers = new Headers(options.headers);

    if (sessionCookie) {
        headers.set(
            "Cookie",
            `connect.sid=${encodeURIComponent(sessionCookie.value)}`
        );
    }

    return fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
        cache: "no-store"
    });
}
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
        signal: AbortSignal.timeout(12_000),
        ...options,
        headers,
        cache: "no-store"
    });
}
export async function hasSessionCookie(): Promise<boolean> {
    return (await cookies()).has("connect.sid");
}

export async function hasActiveSession(): Promise<boolean> {
    if (!(await hasSessionCookie())) return false;

    const response = await serverApiFetch("/api/auth/me", {
        signal: AbortSignal.timeout(4000),
    });

    if (response.status === 401 || response.status === 403) return false;
    if (!response.ok) throw new Error("Could not verify the current session");
    return true;
}

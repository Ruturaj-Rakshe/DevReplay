import CreateSessionForm from "@/componentsMade/sessions/createSessionForm";
import { serverApiFetch } from "@/libImade/api";
import type { Session } from "@/types/session.types";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/componentsMade/sessions/LogoutButton";

async function fetchSessions(): Promise<Session[]> {
    const response = await serverApiFetch("/api/sessions");

    if (response.status === 401) {
        redirect("/login");
    }

    if (!response.ok) {
        throw new Error('Failed to fetch sessions');
    }

    const sessions = await response.json();

    return sessions;
}

export default async function SessionsPage() {
    const allSessions = await fetchSessions();

    return (
        <main className="p-8">
            <header className="mb-4 flex items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">My Coding Sessions</h1>
                <LogoutButton />
            </header>

            <CreateSessionForm />

            <div className="mt-4">
                {allSessions.map((session: Session) => (
                    <Link key={session.id} href={`/sessions/${session.id}`} className="block mb-4 p-4 border rounded-lg">
                        <h2 className="text-xl font-semibold">{session.title}</h2>
                        <p className="text-gray-600">{session.description}</p>
                        <p>
                            Created at: {new Date(session.createdAt).toLocaleDateString()}
                        </p>
                    </Link>
                ))}
            </div>
        </main>
    );
}
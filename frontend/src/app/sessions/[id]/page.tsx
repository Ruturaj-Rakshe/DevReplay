import EditSessionForm from "@/componentsMade/sessions/editSessionForm";
import type { Session } from "@/types/session.types";
import { JSX } from "react/jsx-runtime";
import { hasSessionCookie, serverApiFetch } from "@/libImade/api";
import { notFound, redirect } from "next/navigation";
import "./session-notes.css";
import RecordingPlayer from "@/componentsMade/recorder/RecordingPlayer";

async function fetchAParticularSession(sessionId: number): Promise<Session> {
    const response = await serverApiFetch(`/api/sessions/${sessionId}`);

    if (response.status === 401) {
        redirect("/login");
    }

    if (response.status === 404) {
        notFound();
    }

    if (!response.ok) {
        throw new Error("Failed to retrieve session");
    }


    const sessionDetails = await response.json();

    return sessionDetails;
}

export default async function SessionDetailsForAParticularSession({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ t?: string | string[] }>;
}): Promise<JSX.Element> {
    if (!(await hasSessionCookie())) redirect("/login");

    const { id } = await params;
    const { t } = await searchParams;

    const startTime =
        typeof t === "string" &&
            t.trim() !== "" &&
            Number.isFinite(Number(t)) &&
            Number(t) >= 0
            ? Number(t)
            : undefined;


    const session = await fetchAParticularSession(Number(id));
    return (
        <main className="session-notes">
            <EditSessionForm key={session.id} session={session}>
                {session.recordingKey ? (
                    <section aria-label="Session recording">
                        <h2 className="mb-4 text-lg font-semibold">Session Recording</h2>
                        <RecordingPlayer sessionId={session.id} startTime={startTime} />
                    </section>
                ) : null}
            </EditSessionForm>
        </main>
    );
}

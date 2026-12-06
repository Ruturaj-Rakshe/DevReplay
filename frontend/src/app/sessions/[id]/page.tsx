import EditSessionForm from "@/componentsMade/sessions/editSessionForm";
import type { SessionDetailsPageProps, Session } from "@/types/session.types";
import { JSX } from "react/jsx-runtime";
import { hasSessionCookie, serverApiFetch } from "@/libImade/api";
import { notFound, redirect } from "next/navigation";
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

export default async function SessionDetailsForAParticularSession({ params }: SessionDetailsPageProps): Promise<JSX.Element> {
    if (!(await hasSessionCookie())) redirect("/login");

    const { id } = await params;

    const session = await fetchAParticularSession(Number(id));
    const { title, description, status } = session;

    return (
        <main className="p-8">
            <h1 className="text-2xl font-bold">
                Session Details
            </h1>

            <EditSessionForm session={session} />

            <p className="mt-4">Session ID: {id}</p>

            <p className="mt-4">Session Title: {title}</p>

            <p className="mt-4">
                Session Description: {description}
            </p>

            <p className="mt-4">Session Status: {status}</p>

            <div className="mt-8">
                <h2 className="mb-4 text-xl font-semibold">
                    Session Recording
                </h2>

                {session.recordingKey ? (
                    <RecordingPlayer sessionId={session.id} />
                ) : (
                    <p className="text-sm text-gray-500">
                        No recording available for this session.
                    </p>
                )}
            </div>
        </main>
    );
}
export interface Session {
    id: number;
    title: string;
    description: string;
    status: "in-progress" | "completed";
    recordingKey: string | null;
    legacyBlogMigratedAt: string | null;
    createdAt: string;
};

export type SessionDetailsPageProps = {
    params: Promise<{id: string;}>;
};

export interface EditSessionFormProps {
    session: Session;
};

export type RecordingPlaybackUrlResponse = {
    playbackUrl: string;
};


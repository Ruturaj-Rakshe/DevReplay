export interface Session {
    id: number;
    title: string;
    description: string;
    status: "in-progress" | "completed";
    createdAt: string;
}

export type SessionDetailsPageProps = {
    params: Promise<{id: string;}>;
};

export interface EditSessionFormProps {
    session: Session;
}
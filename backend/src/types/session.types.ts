export interface Session {
    id: number;
    title: string;
    description: string;
    status: string;
    createdAt: Date;
}

export interface SessionCreateInput {
    title: string;
    description: string;
}

export interface UpdateSessionInput {
    title?: string;
    description?: string;
    status?: "in-progress" | "completed";
}
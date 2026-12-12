
export interface Blog {
    id: number;
    title: string;
    content: string;
    userId: number;
    legacySessionId: number | null;
    createdAt: string;
    updatedAt: string;
}

export interface Session {
    id: number;
    title: string;
    description: string;
    status: string;
    recordingKey: string | null;
    transcriptionJobName: string | null;
    legacyBlogMigratedAt: Date | null;
    transcriptKey: string | null;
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

export interface InternalSessionUpdateInput extends UpdateSessionInput {
    recordingKey?: string | null;
    transcriptionJobName?: string | null;
    transcriptKey?: string | null;
}

export interface TranscriptionResult {
    results: {
        transcripts: {
            transcript: string;
        }[];
        items: {
            start_time?: string;
            end_time?: string;
            type: string;
            alternatives: {
                content: string;
            }[];
        }[];
    };
}
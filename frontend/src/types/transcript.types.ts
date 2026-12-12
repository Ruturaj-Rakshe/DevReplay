export interface TranscriptSearchResult {
    sessionId: number;
    title: string;
    timestamp: number;
    snippet: string;
}

export interface SearchTranscriptsResponse {
    results: TranscriptSearchResult[];
}
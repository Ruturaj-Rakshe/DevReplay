import { TranscriptSearchResult, SearchTranscriptsResponse } from "@/types/transcript.types";

export async function searchTranscripts(query: string): Promise<TranscriptSearchResult[]>{
    const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/sessions/search?q=${encodeURIComponent(query)}`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    if(!response.ok){
        throw new Error(`Failed to search transcripts: ${response.statusText}`);
    }

    const data: SearchTranscriptsResponse = await response.json();
    return data.results;
}
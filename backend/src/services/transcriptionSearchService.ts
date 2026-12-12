import type { SearchableWord, TranscriptItem } from "../types/transcription.types.js";
import { getAllSessions } from "./sessionServices.js";
import { getTranscriptFromS3 } from "./transcriptionService.js";

export function extractSearchableWords(items: TranscriptItem[]): SearchableWord[]{
    const words: SearchableWord[] = [];

    for(const item of items){
        if(item.type !== "pronunciation") continue;

        const word = item.alternatives?.[0]?.content;

        if(!word || item.start_time === undefined || item.end_time === undefined) continue;

        words.push({
            word: word.toLowerCase(),
            startTime: Number(item.start_time),
            endTime: Number(item.end_time)
        })
    }
    return words;
}

export function findTranscriptMatches(words: SearchableWord[], query: string){
    const queryWords = query.toLowerCase().trim().split(/\s+/);

    if(!query.trim()){
        return [];
    }

     const matches: {
        timestamp: number;
        snippet: string;
    }[] = [];


    for (let i = 0; i <= words.length - queryWords.length; i++) {

        let isMatch = true;

        for (let j = 0; j < queryWords.length; j++) {
            if (words[i + j]?.word !== queryWords[j]) {
                isMatch = false;
                break;
            }
        }



        if (isMatch) {
            matches.push({
                timestamp: words[i]!.startTime,
                snippet: words
                    .slice(
                        Math.max(0, i - 5),
                        Math.min(words.length, i + queryWords.length + 5)
                    )
                    .map(item => item.word)
                    .join(" ")
            });
        }
    }

    return matches;


}


export async function searchUserTranscripts(
    userId: number,
    query: string
) {
    const sessions = await getAllSessions(userId);
    const normalizedQuery = query.toLowerCase().trim();

    const results: {
        sessionId: number;
        title: string;
        matchField: "title" | "description" | "transcript";
        timestamp: number | null;
        snippet: string;
    }[] = [];

    if (!normalizedQuery) return results;

    for (const session of sessions) {
        // Skip original Sessions already migrated to Blogs.
        if (session.legacyBlogMigratedAt !== null) {
            continue;
        }

        // 1. Search recording title.
        if (session.title.toLowerCase().includes(normalizedQuery)) {
            results.push({
                sessionId: session.id,
                title: session.title,
                matchField: "title",
                timestamp: null,
                snippet: session.title
            });
        }

        // 2. Search recording description.
        if (session.description.toLowerCase().includes(normalizedQuery)) {
            results.push({
                sessionId: session.id,
                title: session.title,
                matchField: "description",
                timestamp: null,
                snippet: session.description.slice(0, 500)
            });
        }

        // 3. Search transcript, if available.
        if (!session.transcriptKey) {
            continue;
        }

        const transcript = await getTranscriptFromS3(
            session.transcriptKey
        );

        const words = extractSearchableWords(transcript.items);
        const matches = findTranscriptMatches(words, query);

        for (const match of matches) {
            results.push({
                sessionId: session.id,
                title: session.title,
                matchField: "transcript",
                timestamp: match.timestamp,
                snippet: match.snippet
            });
        }
    }

    return results;
}

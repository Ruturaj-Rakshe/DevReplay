
"use client";

import { useState } from "react";
import { useAnimatedNavigation } from "@/components/ui/page-transition";
import {
    searchTranscripts,
} from "@/libImade/searchTranscripts";
import type { TranscriptSearchResult } from "@/types/transcript.types";
export default function TranscriptSearch() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<TranscriptSearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState("");
    const navigate = useAnimatedNavigation();

    async function handleSearch(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!query.trim()) return;

        setIsSearching(true);
        setError("");

        try {
            const matches = await searchTranscripts(query.trim());
            setResults(matches);
        } catch (error) {
            setError("Failed to search transcripts");
            setResults([]);
        } finally {
            setIsSearching(false);
        }
    }

    return (
        <div>
            <h2>Search Recordings</h2>

            <form onSubmit={handleSearch}>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search spoken words..."
                />

                <button type="submit" disabled={isSearching}>
                    {isSearching ? "Searching..." : "Search"}
                </button>
            </form>

            {error && <p>{error}</p>}


            {results.map((result, index) => (
                <button
                    key={`${result.sessionId}-${result.timestamp}-${index}`}
                    type="button"
                    onClick={() => {
                        navigate(
                            `/sessions/${result.sessionId}?t=${result.timestamp}`
                        );
                    }}
                >
                    <h3>{result.title}</h3>
                    <p>{result.snippet}</p>
                    <p>Timestamp: {result.timestamp}s</p>
                </button>
            ))}

        </div>
    );
}

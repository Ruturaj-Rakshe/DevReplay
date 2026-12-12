import type { SearchableWord } from "../types/transcription.types.js";

import { findTranscriptMatches } from "./transcriptionSearchService.js";

import { findMatchingRecordingSegments } from "../repositories/recordingSearchRepositories.js";

function readWordTimings(value: unknown): SearchableWord[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const words: SearchableWord[] = [];

  for (const item of value) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      continue;
    }

    const word = item as Record<string, unknown>;

    if (
      typeof word.word !== "string" ||
      typeof word.startTime !== "number" ||
      typeof word.endTime !== "number" ||
      !Number.isFinite(word.startTime) ||
      !Number.isFinite(word.endTime)
    ) {
      continue;
    }

    words.push({
      word: word.word,
      startTime: word.startTime,
      endTime: word.endTime,
    });
  }

  return words;
}

export async function searchIndexedRecordings(userId: number, query: string) {
  const normalizedQuery = query.toLowerCase().trim().replace(/\s+/g, " ");

  if (!normalizedQuery) {
    return [];
  }

  // Step 1: Find candidate segments in PostgreSQL.
  const segments = await findMatchingRecordingSegments(userId, normalizedQuery);

  const results: {
    sessionId: number;
    title: string;
    timestamp: number;
    snippet: string;
  }[] = [];

  // Prevent duplicate matches from overlapping segments.
  const seenMatches = new Set<string>();

  // Step 2: Inspect each candidate segment.
  for (const segment of segments) {
    const words = readWordTimings(segment.wordTimings);

    // Step 3: Reuse our existing exact phrase matcher.
    const matches = findTranscriptMatches(words, normalizedQuery);

    for (const match of matches) {
      const key = `${segment.sessionId}:${match.timestamp}`;

      if (seenMatches.has(key)) {
        continue;
      }

      seenMatches.add(key);

      results.push({
        sessionId: segment.sessionId,
        title: segment.session.title,
        timestamp: match.timestamp,
        snippet: match.snippet,
      });
    }
  }

  return results;
}

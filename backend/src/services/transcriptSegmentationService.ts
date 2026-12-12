
import type {
    TranscriptItem,
    SearchableWord,
    RecordingSegmentInput
} from "../types/transcription.types.js";

import {
    extractSearchableWords
} from "./transcriptionSearchService.js";

const WORDS_PER_SEGMENT = 40;
const OVERLAP_WORDS = 10;

export function createRecordingSegments(
    items: TranscriptItem[]
): RecordingSegmentInput[] {

    const words = extractSearchableWords(items);

    const segments: RecordingSegmentInput[] = [];

    const step = WORDS_PER_SEGMENT - OVERLAP_WORDS;

    for (
        let start = 0;
        start < words.length;
        start += step
    ) {
        const segmentWords = words.slice(
            start,
            start + WORDS_PER_SEGMENT
        );

        if (segmentWords.length === 0) {
            break;
        }

        const firstWord = segmentWords[0]!;
        const lastWord = segmentWords[segmentWords.length - 1]!;

        segments.push({
            segmentIndex: segments.length,

            text: segmentWords
                .map((item) => item.word)
                .join(" "),

            startTime: firstWord.startTime,
            endTime: lastWord.endTime,

            // Preserve each word's original timestamp.
            wordTimings: segmentWords.map((item) => ({
                word: item.word,
                startTime: item.startTime,
                endTime: item.endTime
            }))
        });

        if (start + WORDS_PER_SEGMENT >= words.length) {
            break;
        }
    }

    return segments;
}

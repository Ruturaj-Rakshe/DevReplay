export type TranscriptItem = {
    start_time?: string;
    end_time?: string;
    type: string;
    alternatives?: {
        content: string;
    }[];
};

export type SearchableWord = {
    word: string;
    startTime: number;
    endTime: number;
};

export type RecordingSegmentInput = {
    segmentIndex: number;
    text: string;
    startTime: number;
    endTime: number;
    wordTimings: SearchableWord[];
};
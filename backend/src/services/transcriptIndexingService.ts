
import { prisma } from "../db/prisma.js";

import { getASession } from "./sessionServices.js";

import { getTranscriptFromS3 } from "./transcriptionService.js";

import { createRecordingSegments } from "./transcriptSegmentationService.js";

export async function indexRecordingTranscript(
    sessionId: number,
    userId: number
) {
    // Step 1: Find the user's recording.
    const session = await getASession(sessionId, userId);

    if (!session) {
        throw new Error("Session not found");
    }

    // Step 2: Check whether a transcript exists.
    if (!session.transcriptKey) {
        throw new Error("Transcript is not available yet");
    }

    // Step 3: Fetch the transcript from S3.
    const transcript = await getTranscriptFromS3(
        session.transcriptKey
    );

    // Step 4: Convert transcript words into segments.
    const segments = createRecordingSegments(
        transcript.items
    );

    // Step 5: Persist segments in PostgreSQL.
    await prisma.$transaction(async (tx) => {
        // Recheck ownership and the transcript version
        // inside the transaction.
        const currentSession = await tx.session.findFirst({
            where: {
                id: sessionId,
                userId,
                transcriptKey: session.transcriptKey,
                legacyBlogMigratedAt: null
            },
            select: { id: true }
        });

        if (!currentSession) {
            throw new Error(
                "Recording changed or is no longer available"
            );
        }

        // Remove segments from a previous indexing run.
        await tx.recordingSegment.deleteMany({
            where: {
                sessionId
            }
        });

        // Insert the newly generated segments.
        if (segments.length > 0) {
            await tx.recordingSegment.createMany({
                data: segments.map((segment) => ({
                    sessionId,
                    segmentIndex: segment.segmentIndex,
                    text: segment.text,
                    startTime: segment.startTime,
                    endTime: segment.endTime,

                    wordTimings: segment.wordTimings.map((item) => ({
                    word: item.word,
                    startTime: item.startTime,
                    endTime: item.endTime
                    }))
                }))
            });
        }
    });

    return {
        sessionId,
        segmentsIndexed: segments.length
    };
}

import {
  findSessionByTranscriptionJobName,
  updateSessionById,
} from "../repositories/sessionRepositories.js";
import {
  getTranscriptFromS3,
  getTranscriptionJob,
  getTranscriptionOutputKey,
} from "./transcriptionService.js";
import { prisma } from "../db/prisma.js";

import { indexRecordingTranscript } from "./transcriptIndexingService.js";

export async function completeTranscription(jobName: string) {
  const session = await findSessionByTranscriptionJobName(jobName);

  if (!session) {
    throw new Error(`No session found for transcription job ${jobName}`);
  }

  // Transcript was already saved.
  // Retry indexing if this function is called again.
 if (session.transcriptKey) {
    const existingSegments = await prisma.recordingSegment.count({
        where: {
            sessionId: session.id,
        },
    });

    if (existingSegments === 0) {
        await indexRecordingTranscript(session.id, session.userId);
    }

    return session.transcriptKey;
}

  // Verify that AWS Transcribe finished.
  const job = await getTranscriptionJob(jobName);

  if (job.status === "FAILED") {
    throw new Error(job.failureReason ?? "Transcription failed");
  }

  if (job.status !== "COMPLETED") {
    throw new Error(`Transcription not completed: ${job.status}`);
  }

  const bucketName = process.env.S3_RECORDINGS_BUCKET;

  if (!bucketName) {
    throw new Error("S3_RECORDINGS_BUCKET is missing");
  }

  if (!job.transcriptUrl) {
    throw new Error("Transcript URL is missing");
  }

  const transcriptKey = getTranscriptionOutputKey(
    job.transcriptUrl,
    bucketName,
  );

  // Confirm the transcript exists.
  await getTranscriptFromS3(transcriptKey);

  // Save its S3 location in PostgreSQL.
  await updateSessionById(session.id, { transcriptKey }, session.userId);

  // NEW: Save searchable transcript segments in PostgreSQL.
  await indexRecordingTranscript(session.id, session.userId);

  return transcriptKey;
}

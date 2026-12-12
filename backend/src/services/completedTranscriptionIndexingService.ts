import { prisma } from "../db/prisma.js";

import { indexRecordingTranscript } from "./transcriptIndexingService.js";

export async function indexCompletedTranscription(jobName: string) {
  // Find the Session associated with this transcription job.
  const session = await prisma.session.findFirst({
    where: {
      transcriptionJobName: jobName,
      transcriptKey: {
        not: null,
      },
      legacyBlogMigratedAt: null,
    },
    select: {
      id: true,
      userId: true,
      transcriptKey: true,
    },
  });

  if (!session) {
    throw new Error("No completed transcription found for this job");
  }

  // Reuse the indexing service we already built.
  return indexRecordingTranscript(session.id, session.userId);
}

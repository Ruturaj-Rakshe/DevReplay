import { prisma } from "../db/prisma.js";

import { indexRecordingTranscript } from "../services/transcriptIndexingService.js";

async function backfillRecordingSegments() {
  const apply = process.argv.includes("--apply");

  // Find recordings that already have transcripts.
  const sessions = await prisma.session.findMany({
    where: {
      transcriptKey: {
        not: null,
      },
      recordingKey: {
        not: null,
      },
      legacyBlogMigratedAt: null,
    },
    select: {
      id: true,
      userId: true,
      title: true,
      transcriptKey: true,
      _count: {
        select: {
          recordingSegments: true,
        },
      },
    },
    orderBy: {
      id: "asc",
    },
  });

  // Only index recordings with no segments yet.
  const pendingSessions = sessions.filter(
    (session) => session._count.recordingSegments === 0,
  );

  console.table(
    pendingSessions.map((session) => ({
      sessionId: session.id,
      title: session.title,
      existingSegments: session._count.recordingSegments,
    })),
  );

  console.log(`Found ${pendingSessions.length} recordings to index.`);

  if (!apply) {
    console.log("Dry run completed. No database changes made.");
    return;
  }

  let successful = 0;
  let failed = 0;

  for (const session of pendingSessions) {
    try {
      const result = await indexRecordingTranscript(session.id, session.userId);

      // An empty transcript should be investigated.
      if (result.segmentsIndexed === 0) {
        console.warn(`Session ${session.id} produced no segments.`);

        failed++;
        continue;
      }

      successful++;

      console.log(
        `Indexed Session ${session.id}: ` +
          `${result.segmentsIndexed} segments`,
      );
    } catch (error) {
      failed++;

      console.error(`Failed to index Session ${session.id}:`, error);
    }
  }

  console.log("Backfill finished.");
  console.log(`Successful: ${successful}`);
  console.log(`Failed or empty: ${failed}`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

backfillRecordingSegments()
  .catch((error) => {
    console.error("Backfill failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

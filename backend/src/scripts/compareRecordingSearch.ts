import { prisma } from "../db/prisma.js";

import { searchUserTranscripts } from "../services/transcriptionSearchService.js";

import { searchIndexedRecordings } from "../services/recordingDatabaseSearchService.js";

async function compareRecordingSearch() {
  const userId = Number(process.argv[2]);
  const query = process.argv.slice(3).join(" ").trim();

  if (!Number.isSafeInteger(userId) || userId <= 0 || !query) {
    throw new Error(
      "Usage: npx tsx src/scripts/compareRecordingSearch.ts <userId> <query>",
    );
  }

  // Existing search reads transcripts from S3.
  const oldResults = await searchUserTranscripts(userId, query);

  // New search reads indexed segments from PostgreSQL.
  const newResults = await searchIndexedRecordings(userId, query);

  // Only compare spoken matches, not title/description matches.
  const oldTranscriptResults = oldResults.filter(
    (result) => result.matchField === "transcript",
  );

  const matchKey = (result: { sessionId: number; timestamp: number | null }) =>
    `${result.sessionId}:${result.timestamp}`;

  const oldKeys = new Set(oldTranscriptResults.map(matchKey));

  const newKeys = new Set(newResults.map(matchKey));

  const missing = [...oldKeys].filter((key) => !newKeys.has(key));

  const unexpected = [...newKeys].filter((key) => !oldKeys.has(key));

  console.log("Search query:", query);

  console.table({
    oldS3Search: {
      matches: oldTranscriptResults.length,
    },
    newDatabaseSearch: {
      matches: newResults.length,
    },
  });

  console.log("Missing from PostgreSQL:", missing);
  console.log("Only in PostgreSQL:", unexpected);

  if (missing.length === 0 && unexpected.length === 0) {
    console.log("Search results match!");
  } else {
    console.warn("Search results differ. Investigate before switching.");
    process.exitCode = 1;
  }
}

compareRecordingSearch()
  .catch((error) => {
    console.error("Search comparison failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

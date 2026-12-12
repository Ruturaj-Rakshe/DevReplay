import { getAllSessions } from "./sessionServices.js";
import { searchUserBlogs, extractBlogBlocks } from "./blogSearchService.js";
import { searchIndexedRecordings } from "./recordingDatabaseSearchService.js";

export async function searchUserKnowledge(userId: number, query: string) {
  const normalizedQuery = query.toLowerCase().trim();

  if (!normalizedQuery) return [];

  const [sessions, transcriptMatches, blogMatches] = await Promise.all([
    getAllSessions(userId),
    searchIndexedRecordings(userId, query),
    searchUserBlogs(userId, query),
  ]);

  const recordingMetadataResults = [];

  for (const session of sessions) {
    if (session.legacyBlogMigratedAt !== null) continue;

    if (session.title.toLowerCase().includes(normalizedQuery)) {
      recordingMetadataResults.push({
        type: "recording" as const,
        id: session.id,
        title: session.title,
        matchField: "title" as const,
        timestamp: null,
        snippet: session.title,
      });
    }

    const description = extractBlogBlocks(session.description)
      .map((block) => block.text)
      .join(" ");

    if (description.toLowerCase().includes(normalizedQuery)) {
      recordingMetadataResults.push({
        type: "recording" as const,
        id: session.id,
        title: session.title,
        matchField: "description" as const,
        timestamp: null,
        snippet: description.slice(0, 500),
      });
    }
  }

  const recordingTranscriptResults = transcriptMatches.map((match) => ({
    type: "recording" as const,
    id: match.sessionId,
    title: match.title,
    matchField: "transcript" as const,
    timestamp: match.timestamp,
    snippet: match.snippet,
  }));

  return [
    ...recordingMetadataResults,
    ...recordingTranscriptResults,
    ...blogMatches,
  ];
}
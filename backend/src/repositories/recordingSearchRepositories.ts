import { prisma } from "../db/prisma.js";

export async function findMatchingRecordingSegments(
  userId: number,
  query: string,
) {
  return prisma.recordingSegment.findMany({
    where: {
      session: {
        userId,
        legacyBlogMigratedAt: null,
      },
      text: {
        contains: query,
        mode: "insensitive",
      },
    },

    select: {
      id: true,
      sessionId: true,
      segmentIndex: true,
      text: true,
      wordTimings: true,

      session: {
        select: {
          title: true,
        },
      },
    },

    orderBy: [{ sessionId: "asc" }, { segmentIndex: "asc" }],
  });
}


import { prisma } from "../db/prisma.js";

async function previewLegacyBlogs() {
    const candidates = await prisma.session.findMany({
        where: {
            recordingKey: null,
            transcriptKey: null
        },
        select: {
            id: true,
            title: true,
            userId: true,
            transcriptionJobName: true,
            createdAt: true
        },
        orderBy: {
            createdAt: "asc"
        }
    });

    console.log("Total migration candidates:", candidates.length);

    console.table(candidates.map(session => ({
        sessionId: session.id,
        title: session.title,
        userId: session.userId,
        transcriptionJobName: session.transcriptionJobName,
        createdAt: session.createdAt.toISOString()
    })));
}

previewLegacyBlogs()
    .catch(error => {
        console.error("Preview failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

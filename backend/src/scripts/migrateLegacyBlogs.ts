
import { prisma } from "../db/prisma.js";

// Only migrate the Session IDs we explicitly reviewed.
const CONFIRMED_BLOG_IDS = [
    6, 7, 8, 9, 10, 11, 12, 13, 19, 20, 21
];

async function migrateLegacyBlogs() {
    const apply = process.argv.includes("--apply");

    const sessions = await prisma.session.findMany({
        where: {
            id: { in: CONFIRMED_BLOG_IDS },
            recordingKey: null,
            transcriptKey: null,
            transcriptionJobName: null,
        },
        orderBy: {
            id: "asc",
        },
    });

    // Never silently ignore missing or changed records.
    if (sessions.length !== CONFIRMED_BLOG_IDS.length) {
        throw new Error(
            `Expected ${CONFIRMED_BLOG_IDS.length} eligible sessions, ` +
            `but found ${sessions.length}. Migration aborted.`
        );
    }

    console.table(
        sessions.map((session) => ({
            sourceSessionId: session.id,
            title: session.title,
            userId: session.userId,
        }))
    );

    if (!apply) {
        console.log(
            "DRY RUN ONLY. No records changed. " +
            "Use --apply to perform migration."
        );
        return;
    }

    // All writes succeed together, or they are rolled back.
    await prisma.$transaction(async (tx) => {
        for (const session of sessions) {
            // Recheck each source inside the transaction.
            const source = await tx.session.findFirst({
                where: {
                    id: session.id,
                    recordingKey: null,
                    transcriptKey: null,
                    transcriptionJobName: null,
                },
            });

            if (
                !source ||
                source.userId !== session.userId ||
                source.title !== session.title ||
                source.description !== session.description
            ) {
                throw new Error(
                    `Session ${session.id} changed. Migration aborted.`
                );
            }

            const blog = await tx.blog.upsert({
                where: {
                    legacySessionId: source.id,
                },
                update: {},
                create: {
                    title: source.title,
                    content: source.description,
                    userId: source.userId,
                    createdAt: source.createdAt,
                    legacySessionId: source.id,
                },
            });

            // Verify that an existing migrated blog wasn't modified.
            if (
                blog.title !== source.title ||
                blog.content !== source.description ||
                blog.userId !== source.userId ||
                blog.createdAt.getTime() !== source.createdAt.getTime()
            ) {
                throw new Error(
                    `Blog for Session ${source.id} does not match its source.`
                );
            }

            console.log(
                `Session ${source.id} -> Blog ${blog.id}`
            );
        }
    });

    console.log("Migration completed successfully.");
}

migrateLegacyBlogs()
    .catch((error) => {
        console.error("Migration failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

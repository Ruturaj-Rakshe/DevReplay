
import { prisma } from "../db/prisma.js";

const CONFIRMED_LEGACY_SESSION_IDS = [
    6, 7, 8, 9, 10, 11, 12, 13, 19, 20, 21
];

async function markMigratedLegacyBlogs() {
    const apply = process.argv.includes("--apply");

    // Find the blogs we migrated previously.
    const blogs = await prisma.blog.findMany({
        where: {
            legacySessionId: {
                in: CONFIRMED_LEGACY_SESSION_IDS
            }
        },
        select: {
            id: true,
            title: true,
            userId: true,
            legacySessionId: true
        }
    });

    if (blogs.length !== CONFIRMED_LEGACY_SESSION_IDS.length) {
        throw new Error(
            `Expected 11 migrated blogs, found ${blogs.length}. Aborting.`
        );
    }

    const sessions = await prisma.session.findMany({
        where: {
            id: {
                in: CONFIRMED_LEGACY_SESSION_IDS
            }
        }
    });

    if (sessions.length !== CONFIRMED_LEGACY_SESSION_IDS.length) {
        throw new Error("Some original Sessions are missing.");
    }

    // Verify that each migrated blog belongs to its source Session.
    for (const session of sessions) {
        const blog = blogs.find(
            (blog) => blog.legacySessionId === session.id
        );

        if (
            !blog ||
            blog.userId !== session.userId ||
            blog.title !== session.title
        ) {
            throw new Error(
                `Migration verification failed for Session ${session.id}`
            );
        }
    }

    console.table(
        sessions.map((session) => ({
            sessionId: session.id,
            title: session.title,
            alreadyMarked: session.legacyBlogMigratedAt !== null
        }))
    );

    if (!apply) {
        console.log("Dry run completed. No records changed.");
        return;
    }

    // Mark only the confirmed original Sessions.
    await prisma.$transaction(async (tx) => {
        for (const session of sessions) {
            await tx.session.update({
                where: {
                    id: session.id
                },
                data: {
                    legacyBlogMigratedAt:
                        session.legacyBlogMigratedAt ?? new Date()
                }
            });
        }
    });

    console.log("Successfully marked 11 migrated Sessions.");
}

markMigratedLegacyBlogs()
    .catch((error) => {
        console.error("Backfill failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

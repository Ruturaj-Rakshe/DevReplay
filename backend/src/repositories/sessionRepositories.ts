import {prisma} from "../db/prisma.js";
import type { InternalSessionUpdateInput, Session, SessionCreateInput, UpdateSessionInput } from "../types/session.types.js";

export async function findAllSessions(userId: number): Promise<Session[]> {
    const sessions  = await prisma.session.findMany({
        where: {
            userId: userId
        }
    });
    return sessions;
}

export async function findSessionById(sessionId: number, userId: number): Promise<Session | null> {
    const session = await prisma.session.findUnique({
        where: {
            id: sessionId,
            userId: userId
        }
    });
    return session;
}

export async function updateSessionById(sessionId: number, input: InternalSessionUpdateInput, userId: number): Promise<Session | null> {
    const updatedSession = await prisma.session.update({
        where: {
            id: sessionId,
            userId: userId
        },
        data: input
    });
    return updatedSession;
}

export async function createASession(input: SessionCreateInput, userId: number): Promise<Session> {
    const newlyCreatedSession = await prisma.session.create({
        data: {
            title: input.title,
            description: input.description,
            userId: userId
        }
    })
    return newlyCreatedSession;
}

export async function deleteSessionById(sessionId: number, userId: number): Promise<Session | null> {
    try {
        return await prisma.session.delete({
            where: { id: sessionId, userId: userId },
        });
    } catch (error) {
        throw new Error(`Failed to delete session with ID ${sessionId}: ${error}`);
    }
}

export async function findSessionByTranscriptionJobName(jobName: string){
    return prisma.session.findFirst({
        where: {
            transcriptionJobName: jobName
        }
    })
}
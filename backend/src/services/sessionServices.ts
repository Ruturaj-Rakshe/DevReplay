import type {Session, UpdateSessionInput} from '../types/session.types.js';
import type {SessionCreateInput} from '../types/session.types.js';
import { createASession, findAllSessions, findSessionById, updateSessionById, deleteSessionById } from '../repositories/sessionRepositories.js';
import { prisma } from '../db/prisma.js';

export async function getAllSessions(userId: number): Promise<Session[]> {
    const sessions = await findAllSessions(userId);
    return sessions;
}

export async function createSession(input: SessionCreateInput, userId: number): Promise<Session> {
    const newSession = await createASession(input, userId);
    return newSession;
}

export async function getASession(sessionId: number, userId: number): Promise<Session | null> {
    const sessionThatWasFoundByTheIdRequested = await findSessionById(sessionId, userId);
    return sessionThatWasFoundByTheIdRequested;
}

export async function updateASession(sessionId: number, input: UpdateSessionInput, userId: number): Promise<Session | null> {
    const updatedSession = await updateSessionById(sessionId, input, userId);
    return updatedSession;
}

export async function deleteASession(sessionId: number, userId: number): Promise<Session | null> {
    const deletedSession = await deleteSessionById(sessionId, userId);
    return deletedSession;
}
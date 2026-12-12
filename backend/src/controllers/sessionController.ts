import type { Request, Response } from "express";
import {
  getAllSessions,
  createSession,
  getASession,
  updateASession,
  deleteASession,
} from "../services/sessionServices.js";
import {
  createSessionSchema,
  updateSessionSchema,
} from "../validators/session.validator.js";
import {
  getSubtitlesFromS3,
  getTranscriptFromS3,
  getTranscriptionOutputKey,
  getTranscriptionJob,
  startTranscription,
} from "../services/transcriptionService.js";
import { updateSessionById } from "../repositories/sessionRepositories.js";
import { searchUserTranscripts } from "../services/transcriptionSearchService.js";
import { completeTranscription } from "../services/transcriptionCompletionService.js";
export async function getSessionsController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }
    const sessions = await getAllSessions(userId);

    res.status(200).json(sessions);
  } catch (error) {
    console.error("Error fetching sessions:", error);

    res.status(500).json({ message: "Couldn't fetch your sessions" });
  }
}

export async function createNewSessionController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const result = createSessionSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({ message: result.error.message });
      return;
    }

    //Conceptually, it looks like this:
    // {
    // success: true,
    // data: {
    //     title: "Learning Prisma",
    //     description: "Understanding repositories"
    //  //}
    //}

    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({ message: "Login Required" });
      return;
    }

    const newSession = await createSession(result.data, userId);

    res.status(201).json(newSession);
  } catch (error) {
    console.error("Error creating session:", error);

    res.status(500).json({ message: "Couldn't create your session" });
  }
}

export async function getAParticularSessionController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const sessionId = Number(req.params.id);

    if (!sessionId || isNaN(sessionId)) {
      res.status(400).json({ message: "Invalid session ID" });
      return;
    }

    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const session = await getASession(sessionId, userId);

    if (!session) {
      res.status(404).json({ message: "Session not found" });
      return;
    }

    res.status(200).json(session);
  } catch (error) {
    console.error("Error fetching session:", error);
    res.status(500).json({ message: "Couldn't fetch the session" });
  }
}

export async function updateAParticularSessionController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const sessionId = Number(req.params.id);

    if (
      !Number.isInteger(sessionId) ||
      sessionId <= 0 ||
      sessionId > 2147483647
    ) {
      res.status(400).json({
        message: "Invalid session ID",
      });
      return;
    }
    const dataToBeUpdated = updateSessionSchema.safeParse(req.body);

    if (!dataToBeUpdated.success) {
      res.status(400).json({ message: dataToBeUpdated.error.message });
      return;
    }

    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const { title, description, status } = dataToBeUpdated.data;

    const updatedSession = await updateASession(
      sessionId,
      {
        ...(title !== undefined ? { title } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(status !== undefined ? { status } : {}),
      },
      userId,
    );

    if (!updatedSession) {
      res.status(404).json({ message: "Session not found" });
      return;
    }

    res.status(200).json(updatedSession);
  } catch (error) {
    console.error("Error updating session:", error);
    res.status(404).json({
      message:
        "Couldn't update the session, either the session doesn't exist or there was a server error",
    });
  }
}

export async function deleteAParticularSessionController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const sessionId = Number(req.params.id);

    if (
      !Number.isInteger(sessionId) ||
      sessionId <= 0 ||
      sessionId > 2147483647
    ) {
      res.status(400).json({
        message: "Invalid session ID",
      });
      return;
    }

    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const deletedSession = await deleteASession(sessionId, userId);
    if (!deletedSession) {
      res.status(404).json({ message: "Session not found" });
      return;
    }

    res.status(200).json({ message: "Session deleted successfully" });
  } catch (error) {
    console.error("Error deleting session:", error);
    res.status(500).json({ message: "Couldn't delete the session" });
  }
}

export async function startTranscriptionOnRecordingController(
  req: Request,
  res: Response,
) {
  try {
    const sessionId = Number(req.params.id);

    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({
        message: "Invalid session ID",
      });
    }

    //Retrieve session belonging to that logged-in user..
    const session = await getASession(sessionId, userId);

    if (!session) {
      return res.status(404).json({
        message: "Session not found",
      });
    }

    //Transcription by AWS Transcribe isn't possible if there's no video..
    if (!session.recordingKey) {
      return res.status(400).json({
        message: "This session has no recording",
      });
    }

    const result = await startTranscription({
      recordingKey: session.recordingKey,
      userId,
      sessionId,
    });

    await updateSessionById(
      sessionId,
      { transcriptionJobName: result.jobName },
      userId,
    );

    return res.status(202).json({
      message: "Transcription job started",
      jobName: result.jobName,
    });
  } catch (error) {
    console.error("Failed to start transcription:", error);

    return res.status(500).json({
      message: "Couldn't start transcription",
    });
  }
}

export async function getTranscriptionStatusController(
  req: Request,
  res: Response,
) {
  try {
    const sessionId = Number(req.params.id);
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({
        message: "Invalid session ID",
      });
    }

    const session = await getASession(sessionId, userId);

    if (!session) {
      return res.status(404).json({
        message: "Session not found",
      });
    }

    if (!session.transcriptionJobName) {
      return res.status(404).json({
        message: "Transcription hasn't been started",
      });
    }

    // Ask AWS for the transcription job status
    const job = await getTranscriptionJob(session.transcriptionJobName);

    if (job.status === "COMPLETED") {
      // Determine where the transcript is stored in S3
      const bucketName = process.env.S3_RECORDINGS_BUCKET;
      const transcriptKey =
        session.transcriptKey ??
        (job.transcriptUrl && bucketName
          ? getTranscriptionOutputKey(job.transcriptUrl, bucketName)
          : null) ??
        `transcripts/users/${userId}/sessions/${sessionId}/${session.transcriptionJobName}.json`;

      // Retrieve the actual transcript from S3
      const transcript = await getTranscriptFromS3(transcriptKey);

      // Save the key only after retrieval succeeds
      await completeTranscription(session.transcriptionJobName);

      return res.status(200).json({
        status: job.status,
        transcript,
      });
    }

    // Handle jobs that haven't completed
    return res.status(200).json({
      status: job.status,
      failureReason: job.failureReason,
    });
  } catch (error) {
    console.error("Failed to retrieve transcription:", error);

    return res.status(500).json({
      message: "Couldn't retrieve transcription status",
    });
  }
}

export async function getSubtitlesController(req: Request, res: Response) {
  try {
    const sessionId = Number(req.params.id);
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({
        message: "Invalid session ID",
      });
    }

    const session = await getASession(sessionId, userId);

    if (!session) {
      return res.status(404).json({
        message: "Session not found",
      });
    }

    if (!session.transcriptionJobName) return res.status(204).end();

    const job = await getTranscriptionJob(session.transcriptionJobName);

    if (job.status === "IN_PROGRESS" || job.status === "QUEUED") {
      return res.status(202).json({ status: job.status });
    }

    if (job.status !== "COMPLETED" || !job.subtitleUri) {
      return res.status(204).end();
    }

    // Save transcriptKey and index the transcript in PostgreSQL
    await completeTranscription(session.transcriptionJobName);
    const subtitles = await getSubtitlesFromS3(job.subtitleUri);

    res.setHeader("Content-Type", "text/vtt; charset=utf-8");

    return res.status(200).send(subtitles);
  } catch (error) {
    console.error("Subtitle retrieval failed:", error);
    return res.status(500).json({
      message: "Couldn't retrieve subtitles",
    });
  }
}

export async function searchTranscriptsController(req: Request, res: Response) {
  try {
    const userId = req.session.userId;
    const query = req.query.q as string;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (typeof query !== "string" || !query.trim()) {
      return res.status(400).json({
        message: "Search query is required",
      });
    }

    const results = await searchUserTranscripts(userId, query.trim());

    return res.status(200).json({
      results,
    });
  } catch (error) {
    console.error("Transcript search failed:", error);
    return res.status(500).json({
      message: "Couldn't search transcripts",
    });
  }
}

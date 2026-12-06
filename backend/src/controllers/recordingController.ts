import type { Request, Response } from "express";
import { getASession } from "../services/sessionServices.js";
import {
  completeRecordingUpload,
  createRecordingUploadUrl,
  getRecordingPlaybackUrl,
} from "../services/recordingStorage.js";
import { completeRecordingSchema } from "../validators/recording.validator.js";
import { startTranscription } from "../services/transcriptionService.js";
import { updateSessionById } from "../repositories/sessionRepositories.js";

export async function createRecordingUploadUrlController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const sessionId = Number(req.params.id);

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({
        message: "Invalid session ID",
      });
      return;
    }

    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const session = await getASession(sessionId, userId);

    if (!session) {
      res.status(404).json({
        message: "Session not found",
      });
      return;
    }

    const { uploadUrl, objectKey } = await createRecordingUploadUrl(
      userId,
      sessionId,
    );

    res.status(200).json({
      uploadUrl,
      objectKey,
    });
  } catch (error) {
    console.error("Error creating recording upload URL:", error);

    res.status(500).json({
      message: "Couldn't create recording upload URL",
    });
  }
}

export async function completeRecordingUploadController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    // Step 1: Validate session ID
    const sessionId = Number(req.params.id);

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({
        message: "Invalid session ID",
      });
      return;
    }

    // Step 2: Check authentication
    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    // Step 3: Validate request body
    const result = completeRecordingSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        message: "Invalid recording object key",
      });
      return;
    }

    // Step 4: Verify S3 object and update PostgreSQL
    const updatedSession = await completeRecordingUpload(
      sessionId,
      userId,
      result.data.objectKey,
    );

    if(updatedSession && !updatedSession.transcriptionJobName){
        try {
            const {jobName} = await startTranscription({ recordingKey: result.data.objectKey, userId, sessionId });

            await updateSessionById(
                sessionId,
                {transcriptionJobName: jobName},
                userId
            )
        } catch (error) {
            console.error("Failed to start transcription:", error);
        }
    }

    // Step 5: Return updated session
    res.status(200).json(updatedSession);
  } catch (error) {
    console.error("Error completing recording upload:", error);

    res.status(500).json({
      message: "Couldn't complete recording upload",
    });
  }
}

export async function getRecordingPlaybackUrlController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const sessionId = Number(req.params.id);

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({
        message: "Invalid session ID",
      });
      return;
    }

    const userId = req.session.userId;

    if (userId === undefined) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const playbackUrl = await getRecordingPlaybackUrl(sessionId, userId);

    res.status(200).json({
      playbackUrl,
    });
  } catch (error) {
    console.error("Error generating playback URL:", error);

    res.status(500).json({
      message: "Couldn't generate recording playback URL",
    });
  }
}

import { Router } from "express";
import {
  createNewSessionController,
  getSessionsController,
  getAParticularSessionController,
  updateAParticularSessionController,
  deleteAParticularSessionController,
  startTranscriptionOnRecordingController,
  getTranscriptionStatusController,
  getSubtitlesController,
  searchTranscriptsController,
} from "../controllers/sessionController.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import {
  completeRecordingUploadController,
  createRecordingUploadUrlController,
  getRecordingPlaybackUrlController,
} from "../controllers/recordingController.js";
const router = Router();

// base path: /api/session
router.get("/", requireAuth, getSessionsController);
router.post("/", requireAuth, createNewSessionController);
router.get("/search", requireAuth, searchTranscriptsController);
router.get("/:id", requireAuth, getAParticularSessionController);
router.patch("/:id", requireAuth, updateAParticularSessionController);
router.delete("/:id", requireAuth, deleteAParticularSessionController);

router.post(
  "/:id/recording/upload-url",
  requireAuth,
  createRecordingUploadUrlController,
);

router.post(
  "/:id/recording/complete",
  requireAuth,
  completeRecordingUploadController,
);

router.get(
  "/:id/recording/playback-url",
  requireAuth,
  getRecordingPlaybackUrlController,
);

router.post(
  "/:id/transcription/start",
  requireAuth,
  startTranscriptionOnRecordingController,
);

router.get(
  "/:id/transcription/status",
  requireAuth,
  getTranscriptionStatusController,
);

router.get("/:id/transcription/subtitles", requireAuth, getSubtitlesController);

export default router;

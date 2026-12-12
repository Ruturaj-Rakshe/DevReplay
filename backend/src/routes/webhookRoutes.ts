import { Router } from "express";
import { transcriptionWebhookController } from "../controllers/transcriptionWebhookController.js";

const webhookRouter = Router();

webhookRouter.post(
    "/transcription-completed",
    transcriptionWebhookController
);

export default webhookRouter;
import type { Request, Response } from "express";
import { timingSafeEqual } from "node:crypto";
import { completeTranscription } from "../services/transcriptionCompletionService.js";


export async function transcriptionWebhookController(req: Request, res: Response) {
    const configuredKey = process.env.EVENTBRIDGE_WEBHOOK_KEY;

    //Read an http header called x-api-key and compare it to the configured key in a timing-safe way.
    const providedKey = req.get("x-api-key");

    if (!configuredKey) {
        return res.status(503).json({
            message: "Webhook authentication not configured"
        });
    }

    if (!providedKey) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    const expected = Buffer.from(configuredKey);
    const received = Buffer.from(providedKey);

      if (
        expected.length !== received.length ||
        !timingSafeEqual(expected, received)
    ) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    const event = req.body;

    if (
        event?.source !== "aws.transcribe" ||
        event?.["detail-type"] !== "Transcribe Job State Change" ||
        event?.detail?.TranscriptionJobStatus !== "COMPLETED" ||
        typeof event?.detail?.TranscriptionJobName !== "string" ||
        !event.detail.TranscriptionJobName.startsWith("devreplay-")
    ) {
        return res.status(400).json({
            message: "Invalid transcription completion event"
        });
    }


    try {
        const transcriptKey = await completeTranscription(event.detail.TranscriptionJobName);
        return res.status(200).json({
            message: "Transcription synchronized",
            transcriptKey
        })
    } catch(error){
        console.error("Transcription webhook failed:", error);

        return res.status(500).json({
            message: "Failed to synchronize transcription"
        });
    }

}
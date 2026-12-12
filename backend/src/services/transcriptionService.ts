import { GetTranscriptionJobCommand, StartTranscriptionJobCommand } from "@aws-sdk/client-transcribe";
import { randomUUID } from "node:crypto";
import { transcribeClient } from "../config/transcribe.js";
import type { TranscriptionResult } from "../types/session.types.js";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { s3Client } from "../config/s3.js";

export async function startTranscription({ recordingKey, userId, sessionId }: {
    recordingKey: string;
    userId: number;
    sessionId: number;
}){
    const bucketName = process.env.S3_RECORDINGS_BUCKET;

    if(!bucketName) throw new Error("S3_RECORDINGS_BUCKET isn't configured");

    //Amazon Transcribe requires a unique name for each transcription job.
    const jobName = `devreplay-${randomUUID()}`;

    //telling Transcribe where the existing video is stored.
    const mediaUrl =  `s3://${bucketName}/${recordingKey}`;

    const outputKey = `transcripts/users/${userId}/sessions/${sessionId}/`

    const command = new StartTranscriptionJobCommand({
        TranscriptionJobName: jobName,
        LanguageCode: "en-US",
        MediaFormat: "webm",
        //save the transcript in this bucket below
        OutputBucketName: bucketName,
        OutputKey: outputKey,
        Media: {
            //do the transcription job for this file stored in mediaUrl
            MediaFileUri: mediaUrl,
        },
        Subtitles: {
            Formats: ["vtt"],
            OutputStartIndex: 1
        }
    })

    await transcribeClient.send(command);
    return {jobName};
}


//function returns a transcriptUrl once transcription finishes.
export async function getTranscriptionJob(jobName: string){
    const command = new GetTranscriptionJobCommand({
        TranscriptionJobName: jobName
    })

    const response = await transcribeClient.send(command);

    const job = response.TranscriptionJob;

    if(!job) throw new Error("Transcription job not found");

    return {
        jobName: job.TranscriptionJobName, //devreplay-example
        status: job.TranscriptionJobStatus, //"IN_PROGRESS"
        transcriptUrl: job.Transcript?.TranscriptFileUri ?? null, //null
        subtitleUri: job.Subtitles?.SubtitleFileUris?.find((uri) => new URL(uri).pathname.toLowerCase().endsWith(".vtt")) ?? null,
        failureReason: job.FailureReason ?? null //null
    }
}

export async function getTranscriptFromS3(transcriptKey: string){
    const bucketName = process.env.S3_RECORDINGS_BUCKET;

    if(!bucketName) throw new Error("S3_RECORDINGS_BUCKET isn't configured");

    const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: transcriptKey
    })

    const response = await s3Client.send(command);

    if(!response.Body){
        throw new Error("Transcript file is empty");
    }

    const json = await response.Body.transformToString();

    const data = JSON.parse(json);

    return {
        text: data.results.transcripts[0]?.transcript ?? "",
        items: data.results.items,
    };
}

export function getTranscriptionOutputKey(outputUri: string, bucketName: string) {
    const uri = new URL(outputUri);
    const path = uri.pathname.slice(1);
    const bucketPrefix = bucketName + "/";
    let subtitleKey: string;

    if (uri.protocol === "s3:" && uri.hostname === bucketName) {
        subtitleKey = decodeURIComponent(path);
    } else if (uri.protocol === "https:" && uri.hostname.startsWith(bucketName + ".s3")) {
        subtitleKey = decodeURIComponent(path);
    } else if (uri.protocol === "https:" && path.startsWith(bucketPrefix)) {
        subtitleKey = decodeURIComponent(path.slice(bucketPrefix.length));
    } else {
        throw new Error("Unexpected transcription output bucket");
    }

    return subtitleKey;
}

export async function getSubtitlesFromS3(subtitleUri: string) {
    const bucketName = process.env.S3_RECORDINGS_BUCKET;
    if (!bucketName) throw new Error("S3_RECORDINGS_BUCKET is not configured");

    const subtitleKey = getTranscriptionOutputKey(subtitleUri, bucketName);
    const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: subtitleKey
    })

    const response = await s3Client.send(command);

    if(!response.Body){
        throw new Error("Subtitle file is empty");
    }


    return await response.Body.transformToString();
}







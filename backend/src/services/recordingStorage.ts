import { s3Client } from "../config/s3.js";
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { getASession } from "./sessionServices.js";
import { updateSessionById } from "../repositories/sessionRepositories.js";

export async function createRecordingUploadUrl(
    userId: number,
    sessionId: number
) {
    const bucketName = process.env.S3_RECORDINGS_BUCKET;

    if (!bucketName) {
        throw new Error("S3_RECORDINGS_BUCKET is missing");
    }

    const objectKey =
        `recordings/users/${userId}/sessions/${sessionId}/${randomUUID()}.webm`;

    const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: objectKey,
        ContentType: "video/webm",
    });

    const uploadUrl = await getSignedUrl(s3Client, command, {
        expiresIn: 300,
    });

    return {
        uploadUrl,
        objectKey,
    };
}

export async function completeRecordingUpload(sessionId: number, userId: number, objectKey: string){

    //check whetehr the user owns this session

    const session = await getASession(sessionId, userId);

    if(!session){
        throw new Error("Session not found");
    }

    //Check whether the object key belongs to this session or not

    const expectedPrefix =
        `recordings/users/${userId}/sessions/${sessionId}/`;
        
    const fileName = objectKey.slice(expectedPrefix.length);

    if (!objectKey.startsWith(expectedPrefix) || !/^[0-9a-f-]{36}\.webm$/i.test(fileName)) {
        throw new Error("Invalid recording object key");
    }

    const bucketName = process.env.S3_RECORDINGS_BUCKET;

    if(!bucketName) throw new Error("S3 bucket is not configured");

    const command = new HeadObjectCommand({
        Bucket: bucketName,
        Key: objectKey
    })

    const result = await s3Client.send(command);

    if (!result.ContentLength || result.ContentLength <= 0) {
        throw new Error("Recording is empty");
    }

    const updatedSession = await updateSessionById(sessionId, {recordingKey: objectKey}, userId);

    return updatedSession;
}


export async function getRecordingPlaybackUrl(sessionId: number, userId: number){
    
    //find whether this session belongs to this user or not

    const session = await getASession(sessionId, userId);

    if(!session) throw new Error("Session not found");

    //check whether the session has a recording or not
    if(!session.recordingKey){
        throw new Error("No recording found for this session");
    }

    //read the s3 bucket name

    const bucketName = process.env.S3_RECORDINGS_BUCKET;

    if(!bucketName) throw new Error("S3 bucket isn't configured");

    //prepare for an S3 GET Request
    const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: session.recordingKey
    })

    //Generate temporary playback URL
    const playbackUrl = await getSignedUrl(s3Client, command, {expiresIn: 300});

    return playbackUrl;
}
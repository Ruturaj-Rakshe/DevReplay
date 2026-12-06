
import "dotenv/config";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { s3Client } from "../config/s3.js";

async function testS3Connection() {
    try {
        const result = await s3Client.send(
            new HeadObjectCommand({
                Bucket: process.env.S3_RECORDINGS_BUCKET,
                Key: "recordings/tests/devreplay-test.txt",
            })
        );

        console.log("Successfully connected to S3!");
        console.log("File size:", result.ContentLength);
        console.log("Content type:", result.ContentType);
    } catch (error) {
        console.error("S3 connection test failed:", error);
        process.exitCode = 1;
    }
}

testS3Connection();

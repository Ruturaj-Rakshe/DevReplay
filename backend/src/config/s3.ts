import { S3Client } from "@aws-sdk/client-s3";
import { defaultProvider } from "@aws-sdk/credential-provider-node";

const awsRegion = process.env.AWS_REGION;

if (!awsRegion) {
    throw new Error("AWS_REGION environment variable is missing");
}

export const s3Client = new S3Client({
    region: awsRegion,
    credentials: defaultProvider({
        profile: "devreplay"
    })
});
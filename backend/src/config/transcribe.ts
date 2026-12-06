import { TranscribeClient } from "@aws-sdk/client-transcribe";
import { defaultProvider } from "@aws-sdk/credential-provider-node";


const region = process.env.AWS_REGION;
if (!region) {
    throw new Error("AWS_REGION is not defined");
}

export const transcribeClient = new TranscribeClient({
    region,
    credentials: defaultProvider({
        profile: "devreplay",
    })
})
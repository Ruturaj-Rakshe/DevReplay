import {z} from "zod";

export const completeRecordingSchema = z.object({
    objectKey: z.string().min(1)
});
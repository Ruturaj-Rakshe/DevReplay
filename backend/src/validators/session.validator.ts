import {z} from "zod";

export const createSessionSchema = z.object({
    title: z.string().trim().min(1, { message: "Title is required" }),
    description: z.string().trim().min(1, { message: "Description is required" }),
})

export const updateSessionSchema = z.object({
    title: z.string().trim().optional(),
    description: z.string().trim().optional(),
    status: z.enum(["in-progress", "completed"]).optional(),
}).refine((data) => Object.keys(data).length > 0, {
    message: "At least one field (title, description, or status) must be provided for update",
});
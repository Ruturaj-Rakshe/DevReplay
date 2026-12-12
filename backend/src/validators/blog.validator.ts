import {z} from 'zod';

export const createBlogSchema = z.object({
    title: z.string().trim().min(1).max(200),
    content: z.string().trim().min(1).max(1_000_000),
});


export const updateBlogSchema = z.object({
    title: z.string().trim().min(1).max(200).optional(),
    content: z.string().trim().min(1).max(1_000_000).optional(),
}).strict().refine(
    (data) => data.title !== undefined || data.content !== undefined,
    { message: "At least one field is required" }
);

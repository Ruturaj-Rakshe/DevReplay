import { z } from "zod";

export const registerUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/)
    .toLowerCase()
    .regex(/^[a-zA-Z0-9_]+$/, {
      message: "Username can only contain letters, numbers, and underscores.",
    }),

  email: z.string().trim().max(254).toLowerCase(),

  password: z.string().min(15).max(128),
});

export const LoginUserSchema = z.object({
  email: z.string().trim().max(254).toLowerCase(),

  passwordPutByTheUser: z.string().min(1),
});

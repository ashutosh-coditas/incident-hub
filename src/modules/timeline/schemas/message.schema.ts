import { z } from "zod";

export const messageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Write something first")
    .max(2000, "Keep it under 2000 characters"),
});
export type MessageInput = z.infer<typeof messageSchema>;

import { z } from "zod";

export const createActionSchema = z.object({
  title: z.string().trim().min(3, "Describe the action (min 3 characters)").max(200),
  ownerId: z.string().uuid("Choose an owner"),
  kind: z.enum(["mitigation", "follow_up"]).default("mitigation"),
  dueAt: z.iso.datetime({ offset: true }).optional(),
});
export type CreateActionInput = z.infer<typeof createActionSchema>;

export const updateActionSchema = z
  .object({
    title: z.string().trim().min(3).max(200),
    ownerId: z.string().uuid(),
    status: z.enum(["open", "in_progress", "done", "dropped"]),
    dropReason: z.string().trim().min(3, "Give a short reason").max(500),
    dueAt: z.iso.datetime({ offset: true }).nullable(),
    version: z.number().int().min(0),
  })
  .partial()
  .refine((value) => Object.keys(value).some((key) => key !== "version"), {
    message: "Nothing to update",
  });
export type UpdateActionInput = z.infer<typeof updateActionSchema>;

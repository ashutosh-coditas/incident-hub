import { z } from "zod";

export const addParticipantSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["comms", "responder", "observer"]),
});
export type AddParticipantInput = z.infer<typeof addParticipantSchema>;

export const joinSchema = z.object({ role: z.enum(["responder", "observer"]) });
export type JoinInput = z.infer<typeof joinSchema>;

export const handoverSchema = z.object({ toUserId: z.string().uuid() });
export type HandoverInput = z.infer<typeof handoverSchema>;

import { z } from "zod";

const section = z.string().trim().max(8000, "Keep each section under 8000 characters");

export const savePostmortemSchema = z.object({
  summary: section.min(10, "Write a short summary (min 10 characters)"),
  impact: section,
  rootCause: section,
  wentWell: section,
  wentBadly: section,
  followUps: section,
});
export type SavePostmortemInput = z.infer<typeof savePostmortemSchema>;

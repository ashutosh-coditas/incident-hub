import { z } from "zod";

const emptyToUndefined = (value: unknown) => (value === "" || value === null ? undefined : value);

export const severitySchema = z.number().int().min(1).max(4);
const activeStatusSchema = z.enum(["investigating", "identified", "monitoring"]);

export const declareIncidentSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().trim().max(2000).optional(),
  severity: severitySchema,
  serviceIds: z
    .array(z.string().uuid())
    .min(1, "Pick at least one impacted service")
    .max(10, "Pick at most 10 services"),
});
export type DeclareIncidentInput = z.infer<typeof declareIncidentSchema>;

export const changeIncidentSchema = z
  .object({
    severity: severitySchema.optional(),
    status: activeStatusSchema.optional(),
    version: z.number().int().min(0).optional(),
  })
  .refine((value) => value.severity !== undefined || value.status !== undefined, {
    message: "Provide a severity or status to change",
  });
export type ChangeIncidentInput = z.infer<typeof changeIncidentSchema>;

export const resolveIncidentSchema = z.object({
  summary: z.string().trim().min(5, "Describe how it was resolved (min 5 characters)").max(2000),
  version: z.number().int().min(0).optional(),
});
export type ResolveIncidentInput = z.infer<typeof resolveIncidentSchema>;

export const closeIncidentSchema = z.object({
  skipReason: z.string().trim().min(3).max(500).optional(),
  version: z.number().int().min(0).optional(),
});
export type CloseIncidentInput = z.infer<typeof closeIncidentSchema>;

export const reopenIncidentSchema = z.object({
  reason: z.string().trim().max(500).optional(),
  version: z.number().int().min(0).optional(),
});
export type ReopenIncidentInput = z.infer<typeof reopenIncidentSchema>;

export const listIncidentsQuerySchema = z.object({
  status: z
    .enum(["active", "all", "investigating", "identified", "monitoring", "resolved", "closed"])
    .default("active"),
  severity: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(4).optional()),
  serviceId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
  q: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
  sort: z.enum(["severity", "newest"]).default("severity"),
});
export type ListIncidentsQuery = z.infer<typeof listIncidentsQuerySchema>;

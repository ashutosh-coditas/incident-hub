import { z } from "zod";

export const createServiceSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  owningTeam: z.string().trim().min(2, "Owning team is required").max(60),
  description: z.string().trim().max(300).optional(),
});
export type CreateServiceInput = z.infer<typeof createServiceSchema>;

export const updateServiceSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    owningTeam: z.string().trim().min(2).max(60),
    description: z.string().trim().max(300),
    archived: z.boolean(),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;

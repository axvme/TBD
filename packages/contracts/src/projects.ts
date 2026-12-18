import { z } from "zod";
import { entityIdSchema, isoDateTimeSchema, ownerScopeSchema } from "./documents.js";

export const projectSchema = z.object({
  id: entityIdSchema,
  name: z.string().trim().min(1).max(120),
  description: z.string().max(1000).default(""),
  ownerScope: ownerScopeSchema,
  version: z.number().int().min(1),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export type WorkspaceProject = z.infer<typeof projectSchema>;

export const createProjectInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().max(1000).default(""),
});

export type CreateProjectInput = z.input<typeof createProjectInputSchema>;

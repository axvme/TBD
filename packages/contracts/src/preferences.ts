import { z } from "zod";
import { entityIdSchema } from "./documents.js";

export const themeModeSchema = z.enum(["light", "dark", "system"]);
export type ThemeMode = z.infer<typeof themeModeSchema>;

export const markdownViewModeSchema = z.enum(["editor", "preview", "split"]);
export type MarkdownViewMode = z.infer<typeof markdownViewModeSchema>;

export const editorTabSizeSchema = z.union([z.literal(2), z.literal(4), z.literal(8)]);
export type EditorTabSize = z.infer<typeof editorTabSizeSchema>;

export const preferencesSchema = z.object({
  theme: themeModeSchema.default("system"),
  locale: z.enum(["id", "en"]).default("id"),
  sidebarCollapsed: z.boolean().default(false),
  lastRoute: z.string().max(200).default("/"),
  editorFontSize: z.number().int().min(10).max(32).default(14),
  editorWordWrap: z.boolean().default(true),
  editorLineNumbers: z.boolean().default(true),
  editorTabSize: editorTabSizeSchema.default(2),
  markdownViewMode: markdownViewModeSchema.default("split"),
  notepadOpenIds: z.array(entityIdSchema).max(50).default([]),
  notepadActiveId: entityIdSchema.nullable().default(null),
  codeOpenIds: z.array(entityIdSchema).max(50).default([]),
  codeActiveId: entityIdSchema.nullable().default(null),
});

export type Preferences = z.infer<typeof preferencesSchema>;

export const DEFAULT_PREFERENCES: Preferences = preferencesSchema.parse({});

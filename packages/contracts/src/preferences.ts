import { z } from "zod";

export const themeModeSchema = z.enum(["light", "dark", "system"]);
export type ThemeMode = z.infer<typeof themeModeSchema>;

export const preferencesSchema = z.object({
  theme: themeModeSchema.default("system"),
  locale: z.enum(["id", "en"]).default("id"),
  sidebarCollapsed: z.boolean().default(false),
  lastRoute: z.string().max(200).default("/"),
});

export type Preferences = z.infer<typeof preferencesSchema>;

export const DEFAULT_PREFERENCES: Preferences = preferencesSchema.parse({});

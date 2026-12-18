import { create } from "zustand";
import type { ThemeMode } from "@tbd/contracts";
import type { LocalWorkspaceRepository } from "@tbd/local-db";

export type ResolvedTheme = "light" | "dark";

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === "light" || mode === "dark") return mode;
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export function applyThemeToDocument(mode: ThemeMode): ResolvedTheme {
  const resolved = resolveTheme(mode);
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = resolved;
  }
  return resolved;
}

interface ThemeState {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  hydrated: boolean;
  hydrate: (repository: LocalWorkspaceRepository) => Promise<void>;
  setMode: (mode: ThemeMode, repository?: LocalWorkspaceRepository) => Promise<void>;
  toggle: (repository?: LocalWorkspaceRepository) => Promise<void>;
  refreshSystem: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: "system",
  resolved: "light",
  hydrated: false,
  hydrate: async (repository) => {
    try {
      const preferences = await repository.getPreferences();
      const resolved = applyThemeToDocument(preferences.theme);
      set({ mode: preferences.theme, resolved, hydrated: true });
    } catch {
      const resolved = applyThemeToDocument("system");
      set({ mode: "system", resolved, hydrated: true });
    }
  },
  setMode: async (mode, repository) => {
    const resolved = applyThemeToDocument(mode);
    set({ mode, resolved });
    if (repository) {
      await repository.savePreferences({ theme: mode });
    }
  },
  toggle: async (repository) => {
    const next: ThemeMode = get().resolved === "dark" ? "light" : "dark";
    await get().setMode(next, repository);
  },
  refreshSystem: () => {
    if (get().mode !== "system") return;
    const resolved = applyThemeToDocument("system");
    set({ resolved });
  },
}));

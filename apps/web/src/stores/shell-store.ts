import { create } from "zustand";

export type LocalSaveStatus = "idle" | "saving" | "saved" | "error";

interface ShellState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  online: boolean;
  localSaveStatus: LocalSaveStatus;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => boolean;
  setMobileNavOpen: (open: boolean) => void;
  setOnline: (online: boolean) => void;
  setLocalSaveStatus: (status: LocalSaveStatus) => void;
}

export const useShellStore = create<ShellState>((set, get) => ({
  sidebarCollapsed: false,
  mobileNavOpen: false,
  online: typeof navigator === "undefined" ? true : navigator.onLine,
  localSaveStatus: "idle",
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  toggleSidebar: () => {
    const next = !get().sidebarCollapsed;
    set({ sidebarCollapsed: next });
    return next;
  },
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  setOnline: (online) => set({ online }),
  setLocalSaveStatus: (localSaveStatus) => set({ localSaveStatus }),
}));

export function localSaveStatusLabel(status: LocalSaveStatus): string {
  switch (status) {
    case "saving":
      return "Menyimpan…";
    case "saved":
      return "Tersimpan Lokal";
    case "error":
      return "Gagal menyimpan lokal";
    case "idle":
      return "Siap menyimpan lokal";
  }
}

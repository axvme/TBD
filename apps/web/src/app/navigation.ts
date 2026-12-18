import {
  Clock,
  Code2,
  FolderKanban,
  FolderOpen,
  Home,
  NotebookPen,
  Settings,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";

export type AppPath =
  | "/"
  | "/notepad"
  | "/code-editor"
  | "/projects"
  | "/files"
  | "/favorites"
  | "/recent"
  | "/ai"
  | "/settings";

export interface NavItem {
  to: AppPath;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const mainNavItems: NavItem[] = [
  { to: "/", label: "Beranda", description: "Ringkasan dan draf lokal", icon: Home },
  { to: "/notepad", label: "Notepad", description: "Rich Text, Markdown, Plain Text", icon: NotebookPen },
  { to: "/code-editor", label: "Code Editor", description: "Editor kode profesional", icon: Code2 },
  { to: "/projects", label: "Proyek", description: "Proyek lokal", icon: FolderKanban },
  { to: "/files", label: "File", description: "Explorer file", icon: FolderOpen },
  { to: "/favorites", label: "Favorit", description: "Item favorit", icon: Star },
  { to: "/recent", label: "Terbaru", description: "Item terbaru", icon: Clock },
  { to: "/ai", label: "AI Workspace", description: "Assistant, Editor, Agent", icon: Sparkles },
  { to: "/settings", label: "Pengaturan", description: "Tampilan, akun, dan data", icon: Settings },
];

import {
  createRootRoute,
  createRoute,
  createRouter,
  type RouterHistory,
} from "@tanstack/react-router";
import { AppShell } from "./AppShell";
import { HomePage } from "../features/home/HomePage";
import { PlaceholderPage } from "../features/placeholder/PlaceholderPage";
import { ProjectsPage } from "../features/projects/ProjectsPage";
import { SettingsPage } from "../features/settings/SettingsPage";

function NotepadRoute() {
  return (
    <PlaceholderPage
      eyebrow="Notepad"
      title="Professional Notepad"
      description="Lingkungan penulisan profesional untuk Rich Text, Markdown, dan Plain Text."
      notes={[
        "Editor inti dan tiga mode Notepad dijadwalkan pada Stage 02.",
        "Draf lokal sementara dapat dibuat dari Beranda dan tetap tersimpan di perangkat ini.",
        "Notepad tidak bergantung pada AI.",
      ]}
    />
  );
}

function CodeEditorRoute() {
  return (
    <PlaceholderPage
      eyebrow="Code Editor"
      title="Professional Code Editor"
      description="Editor kode profesional untuk proyek terstruktur dan alur pengembangan."
      notes={[
        "Editor inti (CodeMirror 6) dijadwalkan pada Stage 02.",
        "Terminal/runtime sandbox, debugger, Git integration, extension framework, dan advanced LSP bukan baseline Stage 01/02.",
        "Code Editor tetap dapat digunakan tanpa AI.",
      ]}
    />
  );
}

function FilesRoute() {
  return (
    <PlaceholderPage
      eyebrow="Files"
      title="Files / Explorer"
      description="Navigasi file dan struktur proyek pada perangkat ini."
      notes={[
        "Explorer file penuh dijadwalkan bersama editor pada stage berikutnya.",
        "Daftar proyek lokal dasar dapat dikelola dari halaman Proyek.",
        "Penyimpanan eksternal belum tersedia dan belum terintegrasi.",
      ]}
    />
  );
}

function FavoritesRoute() {
  return (
    <PlaceholderPage
      eyebrow="Favorit"
      title="Favorit"
      description="Akses cepat ke dokumen dan proyek yang Anda tandai."
      notes={[
        "Fitur favorit belum diimplementasikan pada Stage 01.",
        "Data lokal yang sudah ada tidak terpengaruh.",
      ]}
    />
  );
}

function RecentRoute() {
  return (
    <PlaceholderPage
      eyebrow="Terbaru"
      title="Item terbaru"
      description="Riwayat dokumen dan proyek yang terakhir dibuka."
      notes={[
        "Riwayat lintas modul dijadwalkan bersama editor pada stage berikutnya.",
        "Dokumen lokal terbaru sementara ditampilkan di Beranda.",
      ]}
    />
  );
}

function AiWorkspaceRoute() {
  return (
    <PlaceholderPage
      eyebrow="AI Workspace"
      title="AI Workspace"
      description="AI Assistant, AI Editor, dan AI Agent dengan kontrol pengguna penuh."
      notes={[
        "AI Workspace belum tersedia pada Stage 01.",
        "Tidak ada konten yang dikirim ke penyedia AI pada Stage 01.",
        "Built-in AI, BYOK, dan batas consent plaintext dijadwalkan setelah fondasi E2EE dan review keamanan.",
      ]}
    />
  );
}

const rootRoute = createRootRoute({
  component: AppShell,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const notepadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/notepad",
  component: NotepadRoute,
});

const codeEditorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/code-editor",
  component: CodeEditorRoute,
});

const projectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/projects",
  component: ProjectsPage,
});

const filesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/files",
  component: FilesRoute,
});

const favoritesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/favorites",
  component: FavoritesRoute,
});

const recentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/recent",
  component: RecentRoute,
});

const aiRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai",
  component: AiWorkspaceRoute,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: SettingsPage,
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  notepadRoute,
  codeEditorRoute,
  projectsRoute,
  filesRoute,
  favoritesRoute,
  recentRoute,
  aiRoute,
  settingsRoute,
]);

export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    ...(history ? { history } : {}),
  });
}

export const router = createAppRouter();

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

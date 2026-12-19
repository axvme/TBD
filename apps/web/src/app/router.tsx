import {
  createRootRoute,
  createRoute,
  createRouter,
  type RouterHistory,
} from "@tanstack/react-router";
import { AppShell } from "./AppShell";
import { EditorWorkspace } from "../features/editors/EditorWorkspace";
import { HomePage } from "../features/home/HomePage";
import { FavoritesPage, FilesPage, RecentPage } from "../features/library/DocumentListPages";
import { PlaceholderPage } from "../features/placeholder/PlaceholderPage";
import { ProjectsPage } from "../features/projects/ProjectsPage";
import { SettingsPage } from "../features/settings/SettingsPage";

function documentSearchSchema(search: Record<string, unknown>): { doc?: string } {
  return { doc: typeof search.doc === "string" ? search.doc : undefined };
}

function NotepadRouteComponent() {
  const search = notepadRoute.useSearch();
  return <EditorWorkspace workspace="notepad" requestedDocumentId={search.doc ?? null} />;
}

function CodeEditorRouteComponent() {
  const search = codeEditorRoute.useSearch();
  return <EditorWorkspace workspace="code" requestedDocumentId={search.doc ?? null} />;
}

function AiWorkspaceRoute() {
  return (
    <PlaceholderPage
      eyebrow="AI Workspace"
      title="AI Workspace"
      description="AI Assistant, AI Editor, dan AI Agent dengan kontrol pengguna penuh."
      notes={[
        "AI Workspace belum tersedia pada Stage 02.",
        "Tidak ada konten yang dikirim ke penyedia AI pada Stage 02.",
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
  validateSearch: documentSearchSchema,
  component: NotepadRouteComponent,
});

const codeEditorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/code-editor",
  validateSearch: documentSearchSchema,
  component: CodeEditorRouteComponent,
});

const projectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/projects",
  component: ProjectsPage,
});

const filesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/files",
  component: FilesPage,
});

const favoritesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/favorites",
  component: FavoritesPage,
});

const recentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/recent",
  component: RecentPage,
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

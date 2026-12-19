import { useEffect, useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import clsx from "clsx";
import {
  CheckCircle2,
  CircleAlert,
  Loader2,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  UserRound,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Dialog, DialogContent } from "../components/ui/dialog";
import { Button } from "../components/ui/button";
import { appLogger } from "../lib/logger";
import { useAppServices } from "../services/context";
import { useAuthStore } from "../stores/auth-store";
import { localSaveStatusLabel, useShellStore } from "../stores/shell-store";
import { useThemeStore } from "../stores/theme-store";
import { mainNavItems, type AppPath } from "./navigation";

function isActivePath(pathname: string, to: AppPath): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

function SaveStatusIcon({ status }: { status: "idle" | "dirty" | "saving" | "saved" | "error" }) {
  if (status === "saving") return <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />;
  if (status === "saved") return <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-success" />;
  if (status === "dirty")
    return <span aria-hidden="true" className="h-2 w-2 rounded-full bg-warning" />;
  if (status === "error") return <CircleAlert aria-hidden="true" className="h-3.5 w-3.5 text-danger" />;
  return null;
}

function MobileNavDialog({
  open,
  onOpenChange,
  pathname,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
}) {
  const saveStatus = useShellStore((state) => state.localSaveStatus);
  const online = useShellStore((state) => state.online);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Navigasi"
        description="Pilih area kerja. Mode tamu tetap berfungsi tanpa akun."
      >
        <nav aria-label="Navigasi utama seluler">
          <ul className="space-y-1">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item.to);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={() => onOpenChange(false)}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex min-h-12 items-center gap-3 rounded-control px-3 text-sm",
                      active
                        ? "bg-elevated font-medium text-primary"
                        : "text-secondary hover:bg-surface hover:text-primary",
                    )}
                  >
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                    <span>
                      <span className="block">{item.label}</span>
                      <span className="block text-xs text-secondary">{item.description}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-4 space-y-1 border-t border-line pt-3 text-xs text-secondary">
          <p>Status penyimpanan: {localSaveStatusLabel(saveStatus)}</p>
          <p>Koneksi: {online ? "Online" : "Offline"} (sinkronisasi cloud belum tersedia)</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AppShell() {
  const { repository } = useAppServices();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const sidebarCollapsed = useShellStore((state) => state.sidebarCollapsed);
  const focusMode = useShellStore((state) => state.focusMode);
  const setSidebarCollapsed = useShellStore((state) => state.setSidebarCollapsed);
  const toggleSidebar = useShellStore((state) => state.toggleSidebar);
  const online = useShellStore((state) => state.online);
  const setOnline = useShellStore((state) => state.setOnline);
  const localSaveStatus = useShellStore((state) => state.localSaveStatus);

  const themeMode = useThemeStore((state) => state.mode);
  const resolvedTheme = useThemeStore((state) => state.resolved);
  const toggleTheme = useThemeStore((state) => state.toggle);

  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    let cancelled = false;
    repository
      .getPreferences()
      .then((preferences) => {
        if (!cancelled) setSidebarCollapsed(preferences.sidebarCollapsed);
      })
      .catch((error: unknown) => {
        appLogger.warn("preferences.load_failed", { error });
      });
    return () => {
      cancelled = true;
    };
  }, [repository, setSidebarCollapsed]);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [setOnline]);

  const handleToggleSidebar = () => {
    const next = toggleSidebar();
    void repository.savePreferences({ sidebarCollapsed: next }).catch((error: unknown) => {
      appLogger.warn("preferences.sidebar_save_failed", { error });
    });
  };

  const handleToggleTheme = () => {
    void toggleTheme(repository).catch((error: unknown) => {
      appLogger.warn("theme.save_failed", { error });
    });
  };

  const profileLabel =
    authStatus === "account" && user
      ? `Akun: ${user.displayName}`
      : "Mode Tamu — buka pengaturan akun";

  return (
    <div className="flex min-h-screen flex-col bg-app text-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[100] focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-contrast"
      >
        Lewati ke konten utama
      </a>

      {!focusMode ? (
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-toolbar px-2 sm:px-4">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Buka navigasi"
          aria-haspopup="dialog"
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen(true)}
        >
          <Menu aria-hidden="true" className="h-5 w-5" />
        </Button>

        <Link
          to="/"
          aria-label="TBD Workspace — Beranda"
          className="flex min-h-10 items-center gap-2 rounded-control px-1 font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-control bg-accent text-sm font-bold text-accent-contrast"
          >
            T
          </span>
          <span className="hidden sm:inline">TBD Workspace</span>
        </Link>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <span
            role="status"
            aria-live="polite"
            className="hidden items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs text-secondary md:inline-flex"
          >
            <SaveStatusIcon status={localSaveStatus} />
            {localSaveStatusLabel(localSaveStatus)}
          </span>

          <span
            role="status"
            aria-live="polite"
            aria-label={`Koneksi: ${online ? "Online" : "Offline"}`}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line px-2.5 text-xs text-secondary"
          >
            {online ? (
              <Wifi aria-hidden="true" className="h-3.5 w-3.5" />
            ) : (
              <WifiOff aria-hidden="true" className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">{online ? "Online" : "Offline"}</span>
          </span>

          <Button
            variant="ghost"
            size="icon"
            aria-label={
              resolvedTheme === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap"
            }
            title={`Tema: ${themeMode} (aktif: ${resolvedTheme})`}
            onClick={handleToggleTheme}
          >
            {resolvedTheme === "dark" ? (
              <Sun aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Moon aria-hidden="true" className="h-5 w-5" />
            )}
          </Button>

          <Link
            to="/settings"
            aria-label={profileLabel}
            title={profileLabel}
            className="inline-flex min-h-10 items-center gap-2 rounded-control px-2 text-sm text-primary hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <UserRound aria-hidden="true" className="h-5 w-5" />
            <span className="hidden max-w-32 truncate lg:inline">
              {authStatus === "account" && user ? user.displayName : "Tamu"}
            </span>
          </Link>
        </div>
      </header>
      ) : null}

      <div className="flex min-h-0 flex-1">
        {!focusMode ? (
        <aside
          aria-label="Sidebar navigasi"
          className={clsx(
            "hidden shrink-0 flex-col border-r border-line bg-sidebar transition-[width] lg:flex",
            sidebarCollapsed ? "w-16" : "w-60",
          )}
        >
          <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto p-2">
            <ul className="space-y-1">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActivePath(pathname, item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      aria-current={active ? "page" : undefined}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={clsx(
                        "flex min-h-10 items-center gap-3 rounded-control px-3 text-sm",
                        sidebarCollapsed && "justify-center px-0",
                        active
                          ? "bg-elevated font-medium text-primary"
                          : "text-secondary hover:bg-elevated hover:text-primary",
                      )}
                    >
                      <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                      <span className={clsx(sidebarCollapsed && "sr-only")}>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="border-t border-line p-2">
            <Button
              variant="ghost"
              size={sidebarCollapsed ? "icon" : "sm"}
              aria-label={sidebarCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
              aria-pressed={sidebarCollapsed}
              className={clsx(!sidebarCollapsed && "w-full justify-start")}
              onClick={handleToggleSidebar}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen aria-hidden="true" className="h-5 w-5" />
              ) : (
                <>
                  <PanelLeftClose aria-hidden="true" className="h-5 w-5" />
                  <span>Ciutkan sidebar</span>
                </>
              )}
            </Button>
          </div>
        </aside>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <main
            id="main-content"
            tabIndex={-1}
            className={clsx("flex-1 focus:outline-none", focusMode ? "p-0" : "p-4 sm:p-6 lg:p-8")}
          >
            <Outlet />
          </main>
          {!focusMode ? (
          <footer
            role="note"
            aria-label="Status lokal dan ketersediaan fitur"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line bg-toolbar px-4 py-2 text-xs text-secondary"
          >
            <span className="inline-flex items-center gap-1.5">
              <SaveStatusIcon status={localSaveStatus} />
              <span data-testid="local-save-status">{localSaveStatusLabel(localSaveStatus)}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Lokal saja di perangkat ini</span>
            <span aria-hidden="true">·</span>
            <span>Sinkronisasi cloud belum tersedia</span>
            <span aria-hidden="true">·</span>
            <span>E2EE belum aktif</span>
          </footer>
          ) : null}
        </div>
      </div>

      <MobileNavDialog open={mobileNavOpen} onOpenChange={setMobileNavOpen} pathname={pathname} />
    </div>
  );
}

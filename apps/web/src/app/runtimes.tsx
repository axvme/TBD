import { useEffect } from "react";
import { useAppServices } from "../services/context";
import { useAuthStore } from "../stores/auth-store";
import { useThemeStore } from "../stores/theme-store";

export function ThemeRuntime() {
  const { repository } = useAppServices();
  const hydrate = useThemeStore((state) => state.hydrate);

  useEffect(() => {
    void hydrate(repository);
    if (typeof window.matchMedia !== "function") return undefined;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => useThemeStore.getState().refreshSystem();
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, [hydrate, repository]);

  return null;
}

export function AuthRuntime() {
  const { authService, logger } = useAppServices();
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    let active = true;
    void hydrate(authService).then(() => {
      if (!active) return;
      const state = useAuthStore.getState();
      logger.info("auth.session.hydrated", {
        mode: state.status,
        serviceAvailable: state.serviceAvailable,
      });
    });
    return () => {
      active = false;
    };
  }, [authService, hydrate, logger]);

  return null;
}

import { createContext, useContext, type ReactNode } from "react";
import type { AuthService } from "@tbd/contracts";
import type { LocalWorkspaceDatabase, LocalWorkspaceRepository } from "@tbd/local-db";
import type { Logger } from "@tbd/observability";

export interface AppServices {
  db: LocalWorkspaceDatabase;
  repository: LocalWorkspaceRepository;
  authService: AuthService;
  logger: Logger;
}

const AppServicesContext = createContext<AppServices | null>(null);

export function AppServicesProvider({
  services,
  children,
}: {
  services: AppServices;
  children: ReactNode;
}) {
  return <AppServicesContext.Provider value={services}>{children}</AppServicesContext.Provider>;
}

export function useAppServices(): AppServices {
  const services = useContext(AppServicesContext);
  if (!services) throw new Error("AppServicesProvider is missing");
  return services;
}

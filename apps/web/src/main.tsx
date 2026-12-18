import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LocalStorageUnavailableError, createLocalWorkspaceDatabase, LocalWorkspaceRepository } from "@tbd/local-db";
import { App } from "./app/App";
import { webConfig } from "./config/env";
import { appLogger } from "./lib/logger";
import { HttpAuthService } from "./services/auth-http";
import "./styles/globals.css";

function StorageUnavailableScreen({ detail }: { detail: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-app p-6">
      <div className="max-w-lg space-y-3 rounded-panel border border-line bg-surface p-6">
        <h1 className="text-xl font-semibold text-primary">Penyimpanan lokal tidak tersedia</h1>
        <p className="text-sm text-secondary">
          TBD Workspace membutuhkan IndexedDB untuk menyimpan data di perangkat ini. Aplikasi tidak
          beralih ke penyimpanan palsu agar tidak ada data yang hilang diam-diam.
        </p>
        <p className="text-sm text-secondary">{detail}</p>
        <p className="text-xs text-secondary">
          Periksa mode privat browser, pengaturan penyimpanan situs, atau ruang penyimpanan yang
          tersedia, lalu muat ulang halaman.
        </p>
      </div>
    </div>
  );
}

const container = document.getElementById("root");
if (!container) throw new Error("Root element is missing");

const root = createRoot(container);

try {
  const db = createLocalWorkspaceDatabase();
  const services = {
    db,
    repository: new LocalWorkspaceRepository(db),
    authService: new HttpAuthService(webConfig.VITE_API_BASE_URL),
    logger: appLogger,
  };
  appLogger.info("app.bootstrap", { environment: webConfig.VITE_APP_ENV, mode: "local-first" });
  root.render(
    <StrictMode>
      <App services={services} />
    </StrictMode>,
  );
} catch (error) {
  appLogger.error("app.storage_unavailable", { error });
  const detail =
    error instanceof LocalStorageUnavailableError
      ? error.message
      : "Penyimpanan lokal gagal dibuka.";
  root.render(
    <StrictMode>
      <StorageUnavailableScreen detail={detail} />
    </StrictMode>,
  );
}

import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "../components/ui/button";
import { appLogger } from "../lib/logger";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Logger redacts secrets and never intentionally includes document content.
    appLogger.error("app.render_error", {
      error,
      componentStack: info.componentStack?.slice(0, 500) ?? null,
    });
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-app p-6">
          <div className="max-w-md space-y-3 rounded-panel border border-line bg-surface p-6">
            <h1 className="text-xl font-semibold text-primary">Terjadi kesalahan tampilan</h1>
            <p className="text-sm text-secondary">
              Data lokal Anda tidak dihapus. Muat ulang halaman untuk melanjutkan.
            </p>
            <Button onClick={() => window.location.reload()}>Muat ulang halaman</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

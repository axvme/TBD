import { render } from "@testing-library/react";
import { createMemoryHistory, type RouterHistory } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { afterEach } from "vitest";
import {
  createLocalWorkspaceDatabase,
  LocalWorkspaceRepository,
  type LocalWorkspaceDatabase,
} from "@tbd/local-db";
import {
  MemoryLogSink,
  createLogger,
  type Logger,
} from "@tbd/observability";
import type {
  AuthService,
  AuthSession,
  AuthUser,
  LoginResult,
} from "@tbd/contracts";
import { App } from "../app/App";
import { AuthApiError } from "../services/auth-http";
import type { AppServices } from "../services/context";

/**
 * TEST-ONLY fake AuthService for UI component tests. It is explicitly not a
 * provider integration and does not prove live authentication. Real HTTP auth
 * behavior is tested through Fastify injection in apps/api.
 */
export interface FakeAuthService extends AuthService {
  readonly calls: string[];
  setSession(result: LoginResult | null): void;
  sessions: AuthSession[];
}

const NOW = "2026-12-18T10:00:00.000Z";
const FUTURE = "2026-12-19T10:00:00.000Z";

export function createFakeAuthService(): FakeAuthService {
  let current: LoginResult | null = null;
  const calls: string[] = [];

  function makeUser(email: string, displayName = "Pengguna Uji"): AuthUser {
    return {
      id: "user-test",
      email: email.toLowerCase(),
      displayName,
      role: "user",
      emailVerified: true,
      createdAt: NOW,
    };
  }

  const service: FakeAuthService = {
    calls,
    sessions: [],
    setSession(result) {
      current = result;
    },
    async getSession() {
      calls.push("getSession");
      return current;
    },
    async register(input) {
      calls.push("register");
      const user = { ...makeUser(input.email, input.displayName), emailVerified: false };
      return {
        user,
        verification: {
          deliveryAvailable: false,
          message:
            "Email delivery belum dikonfigurasi di Stage 01. Gunakan alat pengujian lokal untuk verifikasi.",
        },
      };
    },
    async verifyEmail() {
      calls.push("verifyEmail");
      return { user: makeUser("verified@example.com") };
    },
    async resendVerification() {
      calls.push("resendVerification");
      return { deliveryAvailable: false, message: "Email delivery belum dikonfigurasi." };
    },
    async login(input) {
      calls.push("login");
      if (input.email === "wrong@example.com") {
        throw new AuthApiError("INVALID_CREDENTIALS", "Email or password is incorrect", 401);
      }
      const user = makeUser(input.email);
      const session: AuthSession = {
        id: "session-current",
        userId: user.id,
        createdAt: NOW,
        expiresAt: FUTURE,
        lastSeenAt: NOW,
        userAgent: "vitest",
        current: true,
      };
      service.sessions = [session];
      current = { user, session };
      return current;
    },
    async logout() {
      calls.push("logout");
      current = null;
    },
    async requestPasswordReset() {
      calls.push("requestPasswordReset");
      return { accepted: true, deliveryAvailable: false };
    },
    async resetPassword() {
      calls.push("resetPassword");
    },
    async listSessions() {
      calls.push("listSessions");
      return service.sessions;
    },
    async revokeSession(sessionId) {
      calls.push("revokeSession");
      service.sessions = service.sessions.filter((item) => item.id !== sessionId);
    },
    async startGoogleSignIn(): Promise<never> {
      calls.push("startGoogleSignIn");
      throw new AuthApiError("GOOGLE_SIGN_IN_NOT_CONFIGURED", "Not configured", 501);
    },
  };
  return service;
}

const trackedDbs: LocalWorkspaceDatabase[] = [];

export function trackTestDb(db: LocalWorkspaceDatabase): void {
  trackedDbs.push(db);
}

afterEach(async () => {
  for (const db of trackedDbs.splice(0)) {
    try {
      db.close();
      await db.delete();
    } catch {
      // Ignore cleanup errors for already-deleted databases.
    }
  }
});

export interface TestServicesBundle extends AppServices {
  name: string;
  sink: MemoryLogSink;
  logger: Logger;
  authService: FakeAuthService;
  repository: LocalWorkspaceRepository;
  db: LocalWorkspaceDatabase;
}

export function createTestServices(
  options: { dbName?: string; authService?: FakeAuthService } = {},
): TestServicesBundle {
  const name = options.dbName ?? `tbd-web-test-${globalThis.crypto.randomUUID()}`;
  const db = createLocalWorkspaceDatabase(name);
  trackTestDb(db);
  const sink = new MemoryLogSink();
  const logger = createLogger({ module: "web-test", sink, minLevel: "debug" });
  const repository = new LocalWorkspaceRepository(db);
  const authService = options.authService ?? createFakeAuthService();
  return { name, db, repository, authService, logger, sink };
}

export interface MountedApp {
  history: RouterHistory;
  queryClient: QueryClient;
  unmount: () => void;
}

export function mountApp(services: AppServices, path = "/"): MountedApp {
  const history = createMemoryHistory({ initialEntries: [path] });
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false, staleTime: 0 },
    },
  });
  const result = render(
    <App services={services} history={history} queryClient={queryClient} />,
  );
  return { history, queryClient, unmount: result.unmount };
}

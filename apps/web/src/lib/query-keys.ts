import type { OwnerScope } from "@tbd/contracts";

export const queryKeys = {
  documents: (scope: OwnerScope) => ["documents", scope] as const,
  projects: (scope: OwnerScope) => ["projects", scope] as const,
  preferences: ["preferences"] as const,
  accountSessions: (userId: string) => ["account-sessions", userId] as const,
};

import type { AuthSession, AuthUser, UserRole } from "@tbd/contracts";

export interface UserRecord {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  role: UserRole;
  emailVerified: boolean;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
  lastSeenAt: string;
  userAgent: string | null;
  revokedAt: string | null;
}

export type EmailTokenPurpose = "verify-email" | "reset-password";

export interface EmailTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  purpose: EmailTokenPurpose;
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
}

export interface AuthRepository {
  getUserByEmail(email: string): Promise<UserRecord | undefined>;
  getUserById(id: string): Promise<UserRecord | undefined>;
  createUser(user: UserRecord): Promise<void>;
  updateUser(user: UserRecord): Promise<void>;
  createSession(session: SessionRecord): Promise<void>;
  getSessionByTokenHash(tokenHash: string): Promise<SessionRecord | undefined>;
  updateSession(session: SessionRecord): Promise<void>;
  listSessionsByUser(userId: string): Promise<SessionRecord[]>;
  createEmailToken(token: EmailTokenRecord): Promise<void>;
  getEmailTokenByHash(tokenHash: string, purpose: EmailTokenPurpose): Promise<EmailTokenRecord | undefined>;
  updateEmailToken(token: EmailTokenRecord): Promise<void>;
}

/**
 * Local reference repository (in-process memory). Accounts and sessions do not
 * survive an API process restart. Not a production persistence adapter; the
 * Drizzle/PostgreSQL schema is prepared separately and is not connected yet.
 */
export class InMemoryAuthRepository implements AuthRepository {
  private readonly usersById = new Map<string, UserRecord>();
  private readonly userIdByEmail = new Map<string, string>();
  private readonly sessionsById = new Map<string, SessionRecord>();
  private readonly sessionIdByTokenHash = new Map<string, string>();
  private readonly emailTokensByHash = new Map<string, EmailTokenRecord>();

  async getUserByEmail(email: string): Promise<UserRecord | undefined> {
    const id = this.userIdByEmail.get(email);
    return id ? this.clone(this.usersById.get(id)) : undefined;
  }

  async getUserById(id: string): Promise<UserRecord | undefined> {
    return this.clone(this.usersById.get(id));
  }

  async createUser(user: UserRecord): Promise<void> {
    this.usersById.set(user.id, this.clone(user)!);
    this.userIdByEmail.set(user.email, user.id);
  }

  async updateUser(user: UserRecord): Promise<void> {
    if (!this.usersById.has(user.id)) throw new Error("User does not exist");
    this.usersById.set(user.id, this.clone(user)!);
  }

  async createSession(session: SessionRecord): Promise<void> {
    this.sessionsById.set(session.id, this.clone(session)!);
    this.sessionIdByTokenHash.set(session.tokenHash, session.id);
  }

  async getSessionByTokenHash(tokenHash: string): Promise<SessionRecord | undefined> {
    const id = this.sessionIdByTokenHash.get(tokenHash);
    return id ? this.clone(this.sessionsById.get(id)) : undefined;
  }

  async updateSession(session: SessionRecord): Promise<void> {
    if (!this.sessionsById.has(session.id)) throw new Error("Session does not exist");
    this.sessionsById.set(session.id, this.clone(session)!);
  }

  async listSessionsByUser(userId: string): Promise<SessionRecord[]> {
    return [...this.sessionsById.values()]
      .filter((session) => session.userId === userId)
      .map((session) => this.clone(session)!);
  }

  async createEmailToken(token: EmailTokenRecord): Promise<void> {
    this.emailTokensByHash.set(token.tokenHash, this.clone(token)!);
  }

  async getEmailTokenByHash(
    tokenHash: string,
    purpose: EmailTokenPurpose,
  ): Promise<EmailTokenRecord | undefined> {
    const token = this.emailTokensByHash.get(tokenHash);
    if (!token || token.purpose !== purpose) return undefined;
    return this.clone(token);
  }

  async updateEmailToken(token: EmailTokenRecord): Promise<void> {
    this.emailTokensByHash.set(token.tokenHash, this.clone(token)!);
  }

  private clone<T>(value: T | undefined): T | undefined {
    return value === undefined ? undefined : structuredClone(value);
  }
}

export function toPublicUser(user: UserRecord): AuthUser {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
  };
}

export function toPublicSession(session: SessionRecord, current: boolean): AuthSession {
  return {
    id: session.id,
    userId: session.userId,
    createdAt: session.createdAt,
    expiresAt: session.expiresAt,
    lastSeenAt: session.lastSeenAt,
    userAgent: session.userAgent,
    current,
  };
}

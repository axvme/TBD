import { describe, expect, it } from "vitest";
import {
  AppError,
  DEFAULT_PREFERENCES,
  STAGE_01_AVAILABILITY,
  appErrorSchema,
  createDocumentInputSchema,
  documentSchema,
  loginInputSchema,
  ownerScopeSchema,
  passwordSchema,
  preferencesSchema,
  storageModeSchema,
  syncStatusSchema,
} from "./index.js";

describe("@tbd/contracts", () => {
  it("accepts valid document and project inputs and trims titles", () => {
    const input = createDocumentInputSchema.parse({ title: "  Catatan lokal  " });
    expect(input).toEqual({
      title: "Catatan lokal",
      format: "plain-text",
      content: "",
      projectId: null,
      language: "plaintext",
      favorite: false,
      originalFilename: null,
      unsupportedFormat: false,
    });
  });

  it("rejects empty titles and invalid format", () => {
    expect(createDocumentInputSchema.safeParse({ title: "   " }).success).toBe(false);
    expect(
      createDocumentInputSchema.safeParse({ title: "Valid", format: "pdf" }).success,
    ).toBe(false);
  });

  it("validates canonical sync statuses and does not accept a fake 'Offline' status", () => {
    expect(syncStatusSchema.options).toEqual([
      "Saved Locally",
      "Saving",
      "Pending Sync",
      "Syncing",
      "Synced",
      "Sync Error",
      "Conflict Detected",
    ]);
    expect(syncStatusSchema.safeParse("Offline").success).toBe(false);
    expect(syncStatusSchema.safeParse("Saved Locally").success).toBe(true);
  });

  it("validates owner scope and document schema", () => {
    expect(ownerScopeSchema.safeParse("guest").success).toBe(true);
    expect(ownerScopeSchema.safeParse("account:user-123").success).toBe(true);
    expect(ownerScopeSchema.safeParse("account:bad scope").success).toBe(false);

    const now = "2026-12-18T10:00:00.000Z";
    const doc = {
      id: "doc-1",
      projectId: null,
      title: "Contoh",
      format: "markdown",
      content: "# Hai",
      ownerScope: "guest",
      version: 1,
      createdAt: now,
      updatedAt: now,
    };
    expect(documentSchema.parse(doc)).toEqual({
      ...doc,
      language: "plaintext",
      favorite: false,
      lastOpenedAt: null,
      deletedAt: null,
      originalFilename: null,
      unsupportedFormat: false,
    });
    expect(documentSchema.safeParse({ ...doc, version: 0 }).success).toBe(false);
  });

  it("provides safe defaults for preferences", () => {
    expect(DEFAULT_PREFERENCES).toEqual({
      theme: "system",
      locale: "id",
      sidebarCollapsed: false,
      lastRoute: "/",
      editorFontSize: 14,
      editorWordWrap: true,
      editorLineNumbers: true,
      editorTabSize: 2,
      markdownViewMode: "split",
      notepadOpenIds: [],
      notepadActiveId: null,
      codeOpenIds: [],
      codeActiveId: null,
    });
    expect(preferencesSchema.parse({})).toEqual(DEFAULT_PREFERENCES);
  });

  it("validates auth inputs and rejects weak passwords", () => {
    expect(loginInputSchema.parse({ email: " User@Example.com ", password: "x" })).toEqual({
      email: "user@example.com",
      password: "x",
    });
    expect(loginInputSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(
      false,
    );
    expect(passwordSchema.safeParse("short").success).toBe(false);
    expect(passwordSchema.safeParse("long-enough-password").success).toBe(true);
  });

  it("serializes AppError payloads with safe defaults", () => {
    const error = new AppError("GOOGLE_SIGN_IN_NOT_CONFIGURED", "Google Sign-In is not active");
    expect(error.status).toBe(501);
    expect(appErrorSchema.parse(error.toPayload())).toEqual({
      code: "GOOGLE_SIGN_IN_NOT_CONFIGURED",
      message: "Google Sign-In is not active",
      retryable: false,
    });
  });

  it("keeps Stage 01 capability claims truthful", () => {
    expect(STAGE_01_AVAILABILITY).toMatchObject({
      cloudSync: "not-available",
      e2ee: "not-available",
      collaboration: "not-available",
      externalStorage: "not-available",
      aiWorkspace: "not-available",
      googleSignIn: "not-configured",
      emailDelivery: "not-configured",
    });
    expect(storageModeSchema.options).toEqual([
      "encrypted-workspace",
      "general-file-access",
    ]);
  });
});

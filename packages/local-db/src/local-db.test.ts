import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";
import { AppError, DEFAULT_PREFERENCES } from "@tbd/contracts";
import {
  LocalWorkspaceDatabase,
  LocalWorkspaceRepository,
  createLocalWorkspaceDatabase,
  migrateGuestData,
  planGuestMigration,
} from "./index.js";

const createdNames: string[] = [];

function uniqueDbName(): string {
  const name = `tbd-test-${globalThis.crypto.randomUUID()}`;
  createdNames.push(name);
  return name;
}

async function deleteDb(name: string): Promise<void> {
  await Dexie.delete(name);
}

function fixedClock() {
  let tick = 0;
  return {
    now: () => new Date(Date.UTC(2026, 11, 18, 10, 0, tick++)),
  };
}

afterEach(async () => {
  for (const name of createdNames.splice(0)) {
    await deleteDb(name);
  }
});

describe("local-first persistence", () => {
  it("keeps documents, projects, and preferences after close and reopen", async () => {
    const name = uniqueDbName();
    const db1 = createLocalWorkspaceDatabase(name);
    const repo1 = new LocalWorkspaceRepository(db1, fixedClock());
    const project = await repo1.createProject("guest", { name: "Proyek Lokal" });
    const doc = await repo1.createDocument("guest", {
      title: "Catatan Pertama",
      format: "markdown",
      content: "# Halo lokal",
      projectId: project.id,
    });
    await repo1.savePreferences({ theme: "dark", sidebarCollapsed: true });
    await repo1.close();

    const db2 = createLocalWorkspaceDatabase(name);
    const repo2 = new LocalWorkspaceRepository(db2, fixedClock());
    const documents = await repo2.listDocuments("guest");
    const projects = await repo2.listProjects("guest");
    const preferences = await repo2.getPreferences();

    expect(documents).toHaveLength(1);
    expect(documents[0]).toMatchObject({ id: doc.id, title: "Catatan Pertama", content: "# Halo lokal" });
    expect(projects.map((item) => item.name)).toEqual(["Proyek Lokal"]);
    expect(preferences).toMatchObject({ theme: "dark", sidebarCollapsed: true });
    await repo2.close();
  });

  it("returns safe default preferences when none are stored", async () => {
    const name = uniqueDbName();
    const db = createLocalWorkspaceDatabase(name);
    const repo = new LocalWorkspaceRepository(db);
    expect(await repo.getPreferences()).toEqual(DEFAULT_PREFERENCES);
    await repo.savePreferences({ theme: "light" });
    expect((await repo.getPreferences()).theme).toBe("light");
    await repo.close();
  });

  it("migrates v1 data to v2 without dropping records", async () => {
    const name = uniqueDbName();
    const legacy = new Dexie(name);
    legacy.version(1).stores({
      projects: "id, updatedAt",
      documents: "id, projectId, updatedAt",
      preferences: "key",
      meta: "key",
    });
    await legacy.open();
    const now = "2026-12-18T09:00:00.000Z";
    await legacy.table("projects").add({
      id: "legacy-project",
      name: "Proyek Lama",
      description: "",
      version: 1,
      createdAt: now,
      updatedAt: now,
    });
    await legacy.table("documents").add({
      id: "legacy-doc",
      projectId: "legacy-project",
      title: "Dokumen Lama",
      format: "plain-text",
      content: "Isi lama tetap ada",
      version: 3,
      createdAt: now,
      updatedAt: now,
    });
    legacy.close();

    const db = new LocalWorkspaceDatabase(name);
    const repo = new LocalWorkspaceRepository(db);
    const documents = await repo.listDocuments("guest");
    const projects = await repo.listProjects("guest");
    expect(documents[0]).toMatchObject({
      id: "legacy-doc",
      content: "Isi lama tetap ada",
      version: 3,
      ownerScope: "guest",
      language: "plaintext",
      favorite: false,
      lastOpenedAt: null,
      deletedAt: null,
      originalFilename: null,
      unsupportedFormat: false,
    });
    expect(projects[0]).toMatchObject({ id: "legacy-project", ownerScope: "guest" });
    const journal = await db.migrationJournal.toArray();
    expect(journal.map((entry) => entry.name)).toContain("v1-to-v2-owner-scope");
    expect(db.tables.map((table) => table.name)).toEqual(
      expect.arrayContaining(["syncQueue", "migrationJournal"]),
    );
    await repo.close();
  });

  it("rejects stale updates instead of overwriting and isolates owner scopes", async () => {
    const name = uniqueDbName();
    const db = createLocalWorkspaceDatabase(name);
    const repo = new LocalWorkspaceRepository(db, fixedClock());
    const doc = await repo.createDocument("guest", { title: "Versi", content: "awal" });
    const updated = await repo.updateDocument("guest", doc.id, {
      content: "baru",
      baseVersion: 1,
    });
    expect(updated.version).toBe(2);

    await expect(
      repo.updateDocument("guest", doc.id, { content: "stale", baseVersion: 1 }),
    ).rejects.toMatchObject({ code: "CONFLICT" });
    expect((await repo.getDocument("guest", doc.id))?.content).toBe("baru");

    expect(await repo.getDocument("account:other-user", doc.id)).toBeNull();
    expect(await repo.listDocuments("account:other-user")).toEqual([]);
    await expect(
      repo.createDocument("guest", {
        title: "Tanpa proyek",
        projectId: "missing-project",
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await repo.close();
  });

  it("validates input and reports safe errors", async () => {
    const name = uniqueDbName();
    const db = createLocalWorkspaceDatabase(name);
    const repo = new LocalWorkspaceRepository(db);
    await expect(repo.createDocument("guest", { title: "   " })).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
    await repo.close();
  });
});

describe("guest to account migration", () => {
  it("requires explicit confirmation and keeps guest source data", async () => {
    const name = uniqueDbName();
    const db = createLocalWorkspaceDatabase(name);
    const repo = new LocalWorkspaceRepository(db, fixedClock());
    await repo.createDocument("guest", { title: "Draf Tamu", content: "Isi tamu" });

    const plan = await planGuestMigration(db, { targetUserId: "user-1" });
    expect(plan.status).toBe("ready");
    expect(plan.guest.documentCount).toBe(1);

    const unconfirmed = await migrateGuestData(db, { targetUserId: "user-1" });
    expect(unconfirmed.status).toBe("confirmation-required");
    expect(await repo.listDocuments("account:user-1")).toHaveLength(0);

    const result = await migrateGuestData(db, { targetUserId: "user-1", confirmed: true });
    expect(result.status).toBe("migrated");
    expect(result.guestSourceRetained).toBe(true);
    expect(result.migrated.documentIds).toHaveLength(1);
    expect(result.verification).toEqual({ targetProjectCount: 0, targetDocumentCount: 1 });
    expect(await repo.listDocuments("account:user-1")).toHaveLength(1);
    expect(await repo.listDocuments("guest")).toHaveLength(1);
    const journal = await db.migrationJournal.toArray();
    expect(journal.map((entry) => entry.name)).toContain("guest-to-account");
    await repo.close();
  });

  it("detects conflicts and refuses to overwrite without explicit resolution", async () => {
    const name = uniqueDbName();
    const db = createLocalWorkspaceDatabase(name);
    const repo = new LocalWorkspaceRepository(db, fixedClock());
    await repo.createProject("guest", { name: "Bersama" });
    await repo.createDocument("guest", { title: "Judul Sama", content: "isi tamu" });
    await repo.createProject("account:user-1", { name: "Bersama" });
    const targetDoc = await repo.createDocument("account:user-1", {
      title: "Judul Sama",
      content: "isi akun asli",
    });

    const plan = await planGuestMigration(db, { targetUserId: "user-1" });
    expect(plan.status).toBe("conflicts");
    expect(plan.conflicts.map((item) => item.reason).sort()).toEqual([
      "duplicate-name",
      "duplicate-title",
    ]);

    const blocked = await migrateGuestData(db, { targetUserId: "user-1", confirmed: true });
    expect(blocked.status).toBe("conflicts");
    expect((await repo.getDocument("account:user-1", targetDoc.id))?.content).toBe("isi akun asli");
    expect(await repo.listDocuments("account:user-1")).toHaveLength(1);

    const docConflict = plan.conflicts.find((item) => item.entityType === "document");
    const projectConflict = plan.conflicts.find((item) => item.entityType === "project");
    expect(docConflict).toBeDefined();
    expect(projectConflict).toBeDefined();

    const kept = await migrateGuestData(db, {
      targetUserId: "user-1",
      confirmed: true,
      resolutions: {
        [docConflict!.key]: "keep-both",
        [projectConflict!.key]: "keep-both",
      },
    });
    expect(kept.status).toBe("migrated");
    const accountDocs = await repo.listDocuments("account:user-1");
    expect(accountDocs).toHaveLength(2);
    expect(accountDocs.find((item) => item.id === targetDoc.id)?.content).toBe("isi akun asli");
    expect(accountDocs.find((item) => item.id !== targetDoc.id)?.title).toBe("Judul Sama (salinan)");
    expect(accountDocs.find((item) => item.id !== targetDoc.id)?.content).toBe("isi tamu");
    const accountProjects = await repo.listProjects("account:user-1");
    expect(accountProjects.map((item) => item.name).sort()).toEqual([
      "Bersama",
      "Bersama (salinan)",
    ]);
    await repo.close();
  });

  it("overwrites only the explicitly resolved target, skips only when asked", async () => {
    const name = uniqueDbName();
    const db = createLocalWorkspaceDatabase(name);
    const repo = new LocalWorkspaceRepository(db, fixedClock());
    await repo.createDocument("guest", { title: "Satu", content: "tamu satu" });
    await repo.createDocument("guest", { title: "Dua", content: "tamu dua" });
    const targetOne = await repo.createDocument("account:user-2", {
      title: "Satu",
      content: "akun satu",
    });
    await repo.createDocument("account:user-2", { title: "Dua", content: "akun dua" });
    const plan = await planGuestMigration(db, { targetUserId: "user-2" });
    const oneConflict = plan.conflicts.find((item) => item.sourceLabel === "Satu");
    const twoConflict = plan.conflicts.find((item) => item.sourceLabel === "Dua");
    expect(oneConflict).toBeDefined();

    const result = await migrateGuestData(db, {
      targetUserId: "user-2",
      confirmed: true,
      resolutions: {
        [oneConflict!.key]: "overwrite-target",
        [twoConflict!.key]: "skip",
      },
    });
    expect(result.status).toBe("migrated");
    expect(result.skipped).toEqual([twoConflict!.key]);
    const updated = await repo.getDocument("account:user-2", targetOne.id);
    expect(updated?.content).toBe("tamu satu");
    expect(updated?.version).toBe(2);
    const accountDocs = await repo.listDocuments("account:user-2");
    expect(accountDocs).toHaveLength(2);
    expect(accountDocs.find((item) => item.title === "Dua")?.content).toBe("akun dua");
    await repo.close();
  });

  it("refuses migration when capacity is exceeded", async () => {
    const name = uniqueDbName();
    const db = createLocalWorkspaceDatabase(name);
    const repo = new LocalWorkspaceRepository(db);
    await repo.createDocument("guest", { title: "Besar", content: "x".repeat(500) });
    const result = await migrateGuestData(db, {
      targetUserId: "user-3",
      confirmed: true,
      capacityLimitBytes: 10,
    });
    expect(result.status).toBe("capacity-exceeded");
    expect(await repo.listDocuments("account:user-3")).toEqual([]);
    expect(await repo.listDocuments("guest")).toHaveLength(1);
    await repo.close();
  });

  it("rolls back and preserves guest data when a write fails", async () => {
    const name = uniqueDbName();
    const db = createLocalWorkspaceDatabase(name);
    const repo = new LocalWorkspaceRepository(db, fixedClock());
    await repo.createProject("guest", { name: "Konflik" });
    const targetProject = await repo.createProject("account:user-4", { name: "Konflik" });
    const plan = await planGuestMigration(db, { targetUserId: "user-4" });
    const conflict = plan.conflicts[0]!;

    await expect(
      migrateGuestData(db, {
        targetUserId: "user-4",
        confirmed: true,
        resolutions: { [conflict.key]: "keep-both" },
        // A duplicate ID must abort instead of overwriting the existing target.
        idFactory: () => targetProject.id,
      }),
    ).rejects.toBeInstanceOf(AppError);

    const accountProjects = await repo.listProjects("account:user-4");
    expect(accountProjects).toHaveLength(1);
    expect(accountProjects[0]?.id).toBe(targetProject.id);
    expect(await repo.listProjects("guest")).toHaveLength(1);
    const journal = await db.migrationJournal.toArray();
    expect(journal.some((entry) => entry.name === "guest-to-account")).toBe(false);
    await repo.close();
  });
});

describe("stage 02 document lifecycle", () => {
  it("tracks favorite, recent, opened time, and unique duplicates", async () => {
    const db = createLocalWorkspaceDatabase(uniqueDbName());
    const repo = new LocalWorkspaceRepository(db, fixedClock());
    const first = await repo.createDocument("guest", {
      title: "Catatan",
      format: "markdown",
      content: "# Pertama",
      favorite: true,
    });
    const second = await repo.createDocument("guest", {
      title: "Catatan",
      format: "plain-text",
      content: "Kedua",
    });
    expect(first.language).toBe("plaintext");
    expect(first.favorite).toBe(true);
    expect(first.lastOpenedAt).toBeNull();
    expect(first.deletedAt).toBeNull();

    const opened = await repo.markDocumentOpened("guest", first.id);
    expect(opened.lastOpenedAt).not.toBeNull();
    expect(opened.version).toBe(first.version);

    const favorites = await repo.listFavoriteDocuments("guest");
    expect(favorites.map((document) => document.id)).toEqual([first.id]);
    const recent = await repo.listRecentDocuments("guest", 10);
    expect(recent[0]?.id).toBe(first.id);
    expect(recent[1]?.id).toBe(second.id);

    const copy = await repo.duplicateDocument("guest", first.id);
    expect(copy.title).toBe("Catatan (salinan)");
    expect(copy.favorite).toBe(false);
    expect(copy.content).toBe("# Pertama");
    expect(copy.id).not.toBe(first.id);
    expect(copy.lastOpenedAt).toBeNull();
    const copyAgain = await repo.duplicateDocument("guest", first.id);
    expect(copyAgain.title).toBe("Catatan (salinan) 2");

    const persisted = await repo.savePreferences({
      editorFontSize: 18,
      markdownViewMode: "preview",
      notepadOpenIds: [first.id, second.id],
      notepadActiveId: first.id,
      codeOpenIds: [],
      codeActiveId: null,
    });
    expect(persisted).toMatchObject({
      editorFontSize: 18,
      markdownViewMode: "preview",
      notepadOpenIds: [first.id, second.id],
    });
    await repo.close();
  });

  it("supports moving projects and safe delete with restore and explicit permanent delete", async () => {
    const db = createLocalWorkspaceDatabase(uniqueDbName());
    const repo = new LocalWorkspaceRepository(db, fixedClock());
    const project = await repo.createProject("guest", { name: "Proyek Tujuan" });
    const doc = await repo.createDocument("guest", {
      title: "Kode",
      format: "code",
      content: "const x = 1;",
      language: "typescript",
      originalFilename: "kode.ts",
    });
    const moved = await repo.moveDocument("guest", doc.id, project.id, doc.version);
    expect(moved.projectId).toBe(project.id);
    expect(moved.version).toBe(2);
    const detached = await repo.moveDocument("guest", doc.id, null, moved.version);
    expect(detached.projectId).toBeNull();

    const deleted = await repo.softDeleteDocument("guest", doc.id, detached.version);
    expect(deleted.deletedAt).not.toBeNull();
    expect(deleted.content).toBe("const x = 1;");
    expect(await repo.listDocuments("guest")).toEqual([]);
    expect((await repo.listDocuments("guest", { includeDeleted: true })).map((item) => item.id)).toEqual([
      doc.id,
    ]);
    expect((await repo.listTrashedDocuments("guest")).map((item) => item.id)).toEqual([doc.id]);
    await expect(
      repo.softDeleteDocument("guest", doc.id, detached.version),
    ).rejects.toMatchObject({ code: "CONFLICT" });

    const restored = await repo.restoreDocument("guest", doc.id, deleted.version);
    expect(restored.deletedAt).toBeNull();
    expect((await repo.listDocuments("guest")).map((item) => item.id)).toEqual([doc.id]);
    expect(await repo.listTrashedDocuments("guest")).toEqual([]);
    await expect(repo.permanentlyDeleteDocument("guest", doc.id)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });

    const deletedAgain = await repo.softDeleteDocument("guest", doc.id, restored.version);
    expect(deletedAgain.deletedAt).not.toBeNull();
    await repo.permanentlyDeleteDocument("guest", doc.id);
    expect(await repo.getDocument("guest", doc.id)).toBeNull();
    await repo.close();
  });

  it("preserves unknown-format content and saves large documents without alteration", async () => {
    const db = createLocalWorkspaceDatabase(uniqueDbName());
    const repo = new LocalWorkspaceRepository(db, fixedClock());
    const original = "\uFEFFawal\r\nisi 😀\r\nakhir\n";
    const unknown = await repo.createDocument("guest", {
      title: "berkas.xyz",
      format: "code",
      content: original,
      language: "plaintext",
      originalFilename: "berkas.xyz",
      unsupportedFormat: true,
    });
    const loaded = await repo.getDocument("guest", unknown.id);
    expect(loaded).toMatchObject({
      content: original,
      originalFilename: "berkas.xyz",
      unsupportedFormat: true,
      format: "code",
    });
    expect(loaded?.content).toBe(original);

    const large = "x".repeat(300_000) + "\r\nselesai";
    const bigDoc = await repo.createDocument("guest", {
      title: "besar.txt",
      format: "plain-text",
      content: large,
    });
    const bigLoaded = await repo.getDocument("guest", bigDoc.id);
    expect(bigLoaded?.content.length).toBe(large.length);
    expect(bigLoaded?.content).toBe(large);
    await repo.close();
  });
});

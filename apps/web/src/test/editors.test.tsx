import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { createTestServices, mountApp } from "./test-utils";
import { recoveryStorageKey } from "../features/editors/recovery";

describe("notepad workspace UI", () => {
  it("opens a seeded markdown document, sanitizes preview, favorites, and saves a rename", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    const doc = await services.repository.createDocument("guest", {
      title: "Markdown Uji",
      format: "markdown",
      content: [
        "# Judul Aman",
        "",
        "<script>alert('jahat')</script>",
        '<img src="https://tracker.example/x.png" onerror="alert(1)">',
        "",
        "- [x] tugas selesai",
      ].join("\n"),
    });
    mountApp(services, `/notepad?doc=${doc.id}`);

    expect(
      await screen.findByRole("heading", { name: "Professional Notepad", level: 1 }),
    ).toBeInTheDocument();
    expect(await screen.findByLabelText("Judul dokumen")).toHaveValue("Markdown Uji");
    const preview = await screen.findByRole("article", { name: "Pratinjau Markdown" });
    expect(within(preview).getByRole("heading", { name: "Judul Aman" })).toBeInTheDocument();
    expect(preview.querySelector("script")).toBeNull();
    expect(preview.querySelector("img")).toBeNull();
    expect(preview.querySelector("strong") ?? preview.textContent).toBeTruthy();
    expect(within(preview).getByText("tugas selesai")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tandai favorit" }));
    await waitFor(async () => {
      expect((await services.repository.getDocument("guest", doc.id))?.favorite).toBe(true);
    });

    const titleInput = screen.getByLabelText("Judul dokumen");
    await user.clear(titleInput);
    await user.type(titleInput, "Markdown Baru");
    expect(await screen.findByTestId("document-save-status")).toHaveTextContent(/Belum disimpan/);
    expect(screen.getByTestId("unsaved-indicator")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Simpan" }));
    await waitFor(
      async () => {
        const saved = await services.repository.getDocument("guest", doc.id);
        expect(saved?.title).toBe("Markdown Baru");
        expect(saved?.favorite).toBe(true);
      },
      { timeout: 3000 },
    );
    expect(await screen.findByTestId("document-save-status")).toHaveTextContent("Tersimpan Lokal");
  });

  it("restores and discards recovery snapshots without silently overwriting saved content", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    const doc = await services.repository.createDocument("guest", {
      title: "Pulihkan Markdown",
      format: "markdown",
      content: "# Tersimpan",
    });
    localStorage.setItem(
      recoveryStorageKey("guest", doc.id),
      JSON.stringify({
        scope: "guest",
        documentId: doc.id,
        title: "Pulihkan Markdown",
        content: "# Dipulihkan dari draf",
        language: "plaintext",
        baseVersion: doc.version,
        savedAt: "2026-12-19T09:00:00.000Z",
      }),
    );
    mountApp(services, `/notepad?doc=${doc.id}`);

    const banner = await screen.findByRole("status", { name: "Draf pemulihan" });
    expect(within(banner).getByText(/belum tersimpan dari sesi sebelumnya/)).toBeInTheDocument();
    await user.click(within(banner).getByRole("button", { name: "Pulihkan perubahan" }));
    const preview = await screen.findByRole("article", { name: "Pratinjau Markdown" });
    expect(await within(preview).findByRole("heading", { name: "Dipulihkan dari draf" })).toBeInTheDocument();
    await waitFor(
      async () => {
        expect((await services.repository.getDocument("guest", doc.id))?.content).toBe(
          "# Dipulihkan dari draf",
        );
      },
      { timeout: 3000 },
    );
    expect(localStorage.getItem(recoveryStorageKey("guest", doc.id))).toBeNull();
  });

  it("discards a recovery snapshot and keeps the saved version", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    const doc = await services.repository.createDocument("guest", {
      title: "Buang Draf",
      format: "plain-text",
      content: "isi tersimpan",
    });
    localStorage.setItem(
      recoveryStorageKey("guest", doc.id),
      JSON.stringify({
        scope: "guest",
        documentId: doc.id,
        title: "Buang Draf",
        content: "isi draf baru",
        language: "plaintext",
        baseVersion: doc.version,
        savedAt: "2026-12-19T09:00:00.000Z",
      }),
    );
    mountApp(services, `/notepad?doc=${doc.id}`);
    const banner = await screen.findByRole("status", { name: "Draf pemulihan" });
    await user.click(within(banner).getByRole("button", { name: "Buang draf pemulihan" }));
    await waitFor(() => {
      expect(screen.queryByRole("status", { name: "Draf pemulihan" })).not.toBeInTheDocument();
    });
    expect(localStorage.getItem(recoveryStorageKey("guest", doc.id))).toBeNull();
    expect((await services.repository.getDocument("guest", doc.id))?.content).toBe("isi tersimpan");
  });

  it("creates a Rich Text note, edits content, and autosaves locally", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    mountApp(services, "/notepad");

    await screen.findByRole("heading", { name: "Professional Notepad", level: 1 });
    await user.click(
      within(screen.getByRole("complementary", { name: "Panel dokumen" })).getByRole(
        "button",
        { name: "Catatan Rich Text baru" },
      ),
    );
    expect(await screen.findByLabelText("Judul dokumen")).toHaveValue("Catatan Rich Text");
    const editor = await screen.findByRole("textbox", { name: "Isi dokumen Catatan Rich Text" });
    await user.click(editor);
    await user.keyboard("Halo dunia nyata");
    expect(await screen.findByText("Halo dunia nyata")).toBeInTheDocument();
    await waitFor(
      async () => {
        const documents = await services.repository.listDocuments("guest");
        expect(documents).toHaveLength(1);
        expect(documents[0]?.format).toBe("rich-text");
        expect(documents[0]?.content).toContain("Halo dunia nyata");
      },
      { timeout: 3000 },
    );
    expect(await screen.findByTestId("document-save-status")).toHaveTextContent("Tersimpan Lokal");
  });
});

describe("code editor workspace UI", () => {
  it("shows language, truthful LSP status, changes language, and preserves unknown formats", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    const code = await services.repository.createDocument("guest", {
      title: "hello.ts",
      format: "code",
      content: "const pesan: string = 'halo';\n",
      language: "typescript",
      originalFilename: "hello.ts",
    });
    mountApp(services, `/code-editor?doc=${code.id}`);

    expect(
      await screen.findByRole("heading", { name: "Professional Code Editor", level: 1 }),
    ).toBeInTheDocument();
    const languageSelect = await screen.findByLabelText("Bahasa");
    expect(languageSelect).toHaveValue("typescript");
    const status = screen.getByRole("group", { name: "Status editor" });
    expect(within(status).getByText(/Language service \(LSP\): tidak aktif/)).toBeInTheDocument();
    expect(within(status).getByText("Encoding: UTF-8")).toBeInTheDocument();
    expect(within(status).getByText(/Bahasa: TypeScript/)).toBeInTheDocument();

    await user.selectOptions(languageSelect, "python");
    await user.click(screen.getByRole("button", { name: "Simpan" }));
    await waitFor(async () => {
      expect((await services.repository.getDocument("guest", code.id))?.language).toBe("python");
    });
  });

  it("shows a clear notice for unknown formats and keeps the original filename", async () => {
    const services = createTestServices();
    const unknown = await services.repository.createDocument("guest", {
      title: "berkas.xyz",
      format: "code",
      content: "isi asli\r\ntanpa konversi",
      language: "plaintext",
      originalFilename: "berkas.xyz",
      unsupportedFormat: true,
    });
    mountApp(services, `/code-editor?doc=${unknown.id}`);
    expect(await screen.findByLabelText("Nama file")).toHaveValue("berkas.xyz");
    expect(await screen.findByText(/Format tidak dikenal — konten dipertahankan/)).toBeInTheDocument();
    expect(screen.getByText(/Nama file asli: berkas\.xyz/)).toBeInTheDocument();
  });
});

describe("files page and trash lifecycle", () => {
  it("lists trashed documents, restores them, and requires confirmation for permanent delete", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    const doc = await services.repository.createDocument("guest", {
      title: "Akan Dihapus",
      format: "plain-text",
      content: "isi",
    });
    await services.repository.softDeleteDocument("guest", doc.id, doc.version);
    const mounted = mountApp(services, "/files");

    expect(await screen.findByRole("heading", { name: "File lokal", level: 1 })).toBeInTheDocument();
    const trashHeading = await screen.findByRole("heading", { name: "Sampah lokal", level: 2 });
    const trashSection = trashHeading.closest("section")!;
    expect(await within(trashSection).findByText("Akan Dihapus")).toBeInTheDocument();
    await user.click(within(trashSection).getByRole("button", { name: "Pulihkan" }));
    await waitFor(
      async () => {
        expect((await services.repository.getDocument("guest", doc.id))?.deletedAt).toBeNull();
      },
      { timeout: 3000 },
    );
    const restored = await services.repository.getDocument("guest", doc.id);
    expect(restored?.deletedAt).toBeNull();
    expect(await screen.findByText("Sampah lokal kosong.")).toBeInTheDocument();

    await services.repository.softDeleteDocument("guest", doc.id, restored!.version);
    mounted.unmount();
    mountApp(services, "/files");
    const trashSection2 = (await screen.findByRole("heading", { name: "Sampah lokal", level: 2 })).closest("section")!;
    expect(await within(trashSection2).findByText("Akan Dihapus")).toBeInTheDocument();
    await user.click(within(trashSection2).getByRole("button", { name: "Hapus permanen" }));
    const dialog = await screen.findByRole("dialog", { name: "Hapus permanen dokumen" });
    await user.click(within(dialog).getByRole("button", { name: "Hapus permanen" }));
    await waitFor(
      async () => {
        expect(await services.repository.getDocument("guest", doc.id)).toBeNull();
      },
      { timeout: 3000 },
    );
    expect(await screen.findByText("Sampah lokal kosong.")).toBeInTheDocument();
  });

  it("shows active files with format filters and opens them by document id", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    const markdown = await services.repository.createDocument("guest", {
      title: "Catatan File",
      format: "markdown",
      content: "# Isi",
    });
    await services.repository.createDocument("guest", {
      title: "kode.ts",
      format: "code",
      content: "const a = 1;",
      language: "typescript",
    });
    mountApp(services, "/files");
    expect(await screen.findByText("Catatan File")).toBeInTheDocument();
    expect(screen.getByText("kode.ts")).toBeInTheDocument();
    expect(screen.getByText(/Code · TypeScript/)).toBeInTheDocument();

    await user.type(screen.getByLabelText("Cari file lokal"), "Catatan");
    expect(screen.getByText("Catatan File")).toBeInTheDocument();
    expect(screen.queryByText("kode.ts")).not.toBeInTheDocument();
    await user.clear(screen.getByLabelText("Cari file lokal"));
    await user.selectOptions(screen.getByLabelText("Filter format"), "code");
    expect(screen.queryByText("Catatan File")).not.toBeInTheDocument();
    expect(screen.getByText("kode.ts")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Filter format"), "all");
    const row = screen.getByText("Catatan File").closest("li")!;
    const link = within(row).getByRole("link", { name: "Buka" });
    await user.click(link);
    expect(
      await screen.findByRole("heading", { name: "Professional Notepad", level: 1 }),
    ).toBeInTheDocument();
    expect(await screen.findByLabelText("Judul dokumen")).toHaveValue("Catatan File");
    expect(markdown.id).toBeTruthy();
  });
});

import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

test.setTimeout(60_000);

async function noHorizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

function codeEditor(page: Page) {
  return page.getByTestId("codemirror-editor").locator(".cm-content");
}

test("notepad rich text: create, format via toolbar, rename, favorite, autosave, and reload restore", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/notepad");
  await expect(page.getByRole("heading", { name: "Professional Notepad", level: 1 })).toBeVisible();
  const panel = page.getByRole("complementary", { name: "Panel dokumen" });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Catatan Rich Text baru" }).click();
  await expect(page.getByLabel("Judul dokumen")).toHaveValue("Catatan Rich Text");

  const editor = page.getByRole("textbox", { name: "Isi dokumen Catatan Rich Text" });
  await editor.click();
  await page.keyboard.insertText("Halo Rich Text E2E");
  await page.keyboard.press("Control+A");
  await page.getByRole("button", { name: "Tebal", exact: true }).click();
  await expect(editor.locator("strong")).toContainText("Halo Rich Text E2E");

  await page.getByLabel("Judul dokumen").fill("Catatan Rich E2E");
  await page.getByRole("button", { name: "Tandai favorit" }).click();
  await expect(page.getByRole("button", { name: "Hapus dari favorit" })).toBeVisible();
  await expect(page.getByTestId("document-save-status")).toHaveText("Tersimpan Lokal");
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);

  // Reload proves local autosave, tab restoration, and favorite persistence.
  await page.reload();
  await expect(page.getByLabel("Judul dokumen")).toHaveValue("Catatan Rich E2E");
  await expect(
    page.getByRole("textbox", { name: "Isi dokumen Catatan Rich E2E" }).locator("strong"),
  ).toContainText("Halo Rich Text E2E");
  await expect(page.getByRole("button", { name: "Hapus dari favorit" })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Catatan Rich E2E/ })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);
});

test("markdown: view modes, sanitized preview, find/replace, status, and exact markdown export", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/notepad");
  await page.getByRole("button", { name: "Catatan Markdown baru" }).click();
  await page.getByLabel("Judul dokumen").fill("Markdown E2E");

  const markdown = [
    "# Judul MD",
    "",
    "<script>alert('x')</script>",
    "",
    "- [x] tugas selesai",
    "",
    "kata satu kata dua",
  ].join("\n");
  const editor = codeEditor(page);
  await editor.click();
  await page.keyboard.insertText(markdown);
  await expect(editor).toContainText("kata satu kata dua");

  const preview = page.getByRole("article", { name: "Pratinjau Markdown" });
  await expect(preview.getByRole("heading", { name: "Judul MD" })).toBeVisible();
  await expect(preview.locator("script")).toHaveCount(0);
  await expect(preview.getByText("tugas selesai")).toBeVisible();
  await expect(preview.locator('input[type="checkbox"]')).toBeDisabled();

  const toolbar = page.getByRole("toolbar", { name: "Toolbar editor teks" });
  await toolbar.getByRole("button", { name: "Pratinjau", exact: true }).click();
  await expect(toolbar.getByRole("button", { name: "Pratinjau", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(preview).toBeVisible();
  await toolbar.getByRole("button", { name: "Editor", exact: true }).click();
  await expect(preview).toBeHidden();
  await expect(editor).toBeVisible();
  await toolbar.getByRole("button", { name: "Split", exact: true }).click();
  await expect(preview).toBeVisible();
  await expect(editor).toBeVisible();

  await toolbar.getByRole("button", { name: "Cari / ganti" }).click();
  const find = page.getByRole("region", { name: "Cari dan ganti" });
  await find.getByLabel("Cari", { exact: true }).fill("kata");
  await expect(find.getByRole("status")).toContainText("2 kecocokan");
  await find.getByLabel("Ganti dengan").fill("frase");
  await find.getByRole("button", { name: "Ganti semua" }).click();
  await expect(find.getByRole("status")).toContainText("2 kecocokan diganti");
  await expect(preview.getByText(/frase satu frase dua/)).toBeVisible();
  await find.getByRole("button", { name: "Tutup pencarian" }).click();

  const status = page.getByRole("group", { name: "Status editor" });
  await expect(status).toContainText("Markdown (CommonMark + GFM)");
  await expect(status).toContainText("Encoding: UTF-8");
  await expect(status).toContainText("kata");
  await expect(page.getByTestId("document-save-status")).toHaveText("Tersimpan Lokal");

  await page.getByRole("button", { name: "Aksi dokumen" }).click();
  await page.getByRole("menuitem", { name: /Ekspor \/ Cetak/ }).click();
  const exportDialog = page.getByRole("dialog", { name: "Ekspor / Cetak dokumen" });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    exportDialog.getByRole("button", { name: "Markdown (.md)" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("Markdown E2E.md");
  const exported = readFileSync((await download.path())!, "utf8");
  expect(exported).toContain("# Judul MD");
  expect(exported).toContain("frase satu frase dua");
  expect(exported).toContain("<script>alert('x')</script>");
  await expect(page.getByText(/File diekspor: Markdown E2E\.md/)).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);
});

test("plain text: unsaved close protection, recovery snapshot banner, and safe delete/restore flow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/notepad");
  await page.getByRole("button", { name: "Catatan Plain Text baru" }).click();
  await expect(page.getByLabel("Judul dokumen")).toHaveValue("Catatan Plain Text");
  const editor = codeEditor(page);
  await editor.click();
  await page.keyboard.insertText("isi rahasia lokal");

  // Empty title makes saving fail; closing the dirty tab must ask the user.
  await page.getByLabel("Judul dokumen").fill("");
  await page.getByRole("button", { name: "Tutup tab Catatan Plain Text" }).click();
  const closeDialog = page.getByRole("dialog", { name: "Perubahan belum tersimpan" });
  await expect(closeDialog).toBeVisible();
  await closeDialog.getByRole("button", { name: "Batal" }).click();
  await expect(closeDialog).toBeHidden();

  await page.getByLabel("Judul dokumen").fill("Plain E2E");
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect(page.getByTestId("document-save-status")).toHaveText("Tersimpan Lokal");
  const docId = await page.getByTestId("editor-workspace").getAttribute("data-document-id");
  expect(docId).toBeTruthy();

  // Closing a saved tab works without a dialog; document stays in the library.
  await page.getByRole("button", { name: "Tutup tab Plain E2E" }).click();
  await expect(page.getByRole("heading", { name: "Belum ada dokumen terbuka" })).toBeVisible();

  // Simulate an interrupted session: a local recovery snapshot exists for the saved doc.
  await page.evaluate(
    ({ id }) => {
      localStorage.setItem(
        `tbd:recovery:v1:guest:${id}`,
        JSON.stringify({
          scope: "guest",
          documentId: id,
          title: "Plain E2E",
          content: "isi hasil pemulihan lokal",
          language: "plaintext",
          baseVersion: 1,
          savedAt: new Date().toISOString(),
        }),
      );
    },
    { id: docId! },
  );
  await page.goto(`/notepad?doc=${docId}`);
  const banner = page.getByRole("status", { name: "Draf pemulihan" });
  await expect(banner).toBeVisible();
  await banner.getByRole("button", { name: "Pulihkan perubahan" }).click();
  await expect(codeEditor(page)).toContainText("isi hasil pemulihan lokal");
  await expect(page.getByTestId("document-save-status")).toHaveText("Tersimpan Lokal");
  await page.reload();
  await expect(page.getByRole("status", { name: "Draf pemulihan" })).toBeHidden();
  await expect(codeEditor(page)).toContainText("isi hasil pemulihan lokal");

  // Safe delete moves the document to the local trash, where it can be restored.
  await page.getByRole("button", { name: "Aksi dokumen" }).click();
  await page.getByRole("menuitem", { name: "Hapus…" }).click();
  const deleteDialog = page.getByRole("dialog", { name: "Hapus dokumen" });
  await deleteDialog.getByRole("button", { name: "Hapus ke Sampah" }).click();
  await expect(page.getByText(/dipindahkan ke Sampah lokal/)).toBeVisible();

  await page.goto("/files");
  const trashSection = page.locator("section", {
    has: page.getByRole("heading", { name: "Sampah lokal", level: 2 }),
  });
  await expect(trashSection.getByText("Plain E2E")).toBeVisible();
  await trashSection.getByRole("button", { name: "Pulihkan" }).click();
  await expect(trashSection.getByText("Sampah lokal kosong.")).toBeVisible();
  const activeSection = page.locator("section", {
    has: page.getByLabel("Cari file lokal"),
  });
  await expect(activeSection.getByText("Plain E2E")).toBeVisible();

  // Delete again and confirm permanent delete with the explicit dialog.
  await page.goto(`/notepad?doc=${docId}`);
  await page.getByRole("button", { name: "Aksi dokumen" }).click();
  await page.getByRole("menuitem", { name: "Hapus…" }).click();
  await page.getByRole("dialog", { name: "Hapus dokumen" }).getByRole("button", { name: "Hapus ke Sampah" }).click();
  await page.goto("/files");
  const trashSection2 = page.locator("section", {
    has: page.getByRole("heading", { name: "Sampah lokal", level: 2 }),
  });
  await expect(trashSection2.getByText("Plain E2E")).toBeVisible();
  await trashSection2.getByRole("button", { name: "Hapus permanen", exact: true }).click();
  const confirmDialog = page.getByRole("dialog", { name: "Hapus permanen dokumen" });
  await confirmDialog.getByRole("button", { name: "Hapus permanen", exact: true }).click();
  await expect(trashSection2.getByText("Sampah lokal kosong.")).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);
});

test("code editor: highlighting, language switch, find/replace, tabs, focus mode, and import/export preservation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/code-editor");
  await expect(page.getByRole("heading", { name: "Professional Code Editor", level: 1 })).toBeVisible();
  const sidebar = page.getByRole("complementary", { name: "Panel file" });
  await sidebar.getByLabel("Nama file baru").fill("hello.ts");
  await sidebar.getByRole("button", { name: "Buat" }).click();
  await expect(page.getByLabel("Nama file", { exact: true })).toHaveValue("hello.ts");
  await expect(page.getByLabel("Bahasa")).toHaveValue("typescript");

  const editor = codeEditor(page);
  await editor.click();
  await page.keyboard.insertText("const pesan: string = 'halo';\nfunction sapa() {\n  return pesan;\n}");
  await expect(editor).toContainText("const pesan");
  await expect(page.locator(".tok-keyword").first()).toBeVisible();
  const status = page.getByRole("group", { name: "Status editor" });
  await expect(status).toContainText("Bahasa: TypeScript");
  await expect(status).toContainText("Language service (LSP): tidak aktif");
  await expect(status).toContainText("Encoding: UTF-8");
  await expect(status).toContainText("Word wrap: Aktif");

  // Go to line and language selection.
  await page.getByLabel("Ke baris").fill("2");
  await page.getByRole("button", { name: "Buka", exact: true }).click();
  await expect(status).toContainText("Baris 2");
  await page.getByLabel("Bahasa").selectOption("python");
  await expect(status).toContainText("Bahasa: Python");

  // Find and replace in the active code document.
  const toolbar = page.getByRole("toolbar", { name: "Toolbar Code Editor" });
  await toolbar.getByRole("button", { name: "Cari / ganti" }).click();
  const find = page.getByRole("region", { name: "Cari dan ganti" });
  await find.getByLabel("Cari", { exact: true }).fill("pesan");
  await expect(find.getByRole("status")).toContainText("2 kecocokan");
  await find.getByLabel("Ganti dengan").fill("msg");
  await find.getByRole("button", { name: "Ganti semua" }).click();
  await expect(editor).toContainText("const msg");
  await expect(editor).toContainText("return msg");
  await find.getByRole("button", { name: "Tutup pencarian" }).click();
  await expect(page.getByTestId("document-save-status")).toHaveText("Tersimpan Lokal");

  // Focus mode hides the shell and Escape exits it.
  await page.getByRole("button", { name: "Mode fokus" }).click();
  await expect(page.getByRole("button", { name: "Keluar mode fokus" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Keluar mode fokus" })).toBeHidden();
  await expect(page.getByRole("heading", { name: "Professional Code Editor", level: 1 })).toBeVisible();

  // Second file opens a second tab; keyboard arrows switch tabs.
  await sidebar.getByLabel("Nama file baru").fill("app.py");
  await sidebar.getByRole("button", { name: "Buat" }).click();
  await expect(page.getByLabel("Nama file", { exact: true })).toHaveValue("app.py");
  await expect(page.getByRole("tab", { name: /hello\.ts/ })).toBeVisible();
  await expect(page.getByRole("tab", { name: /app\.py/ })).toBeVisible();
  await page.getByRole("tab", { name: /hello\.ts/ }).click();
  await expect(page.getByLabel("Nama file", { exact: true })).toHaveValue("hello.ts");
  await page.getByRole("tab", { name: /hello\.ts/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: /app\.py/ })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: /hello\.ts/ }).click();
  await expect(page.getByRole("tab", { name: /hello\.ts/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByLabel("Nama file", { exact: true })).toHaveValue("hello.ts");
  // Tab preference persistence is asynchronous (IndexedDB); let it flush before reload.
  await page.waitForTimeout(500);

  // Reload restores both tabs and the active document.
  await page.reload();
  await expect(page.getByLabel("Nama file", { exact: true })).toHaveValue("hello.ts");
  await expect(page.getByRole("tab", { name: /app\.py/ })).toBeVisible();
  await expect(editor).toContainText("const msg");

  // Importing an unknown text file preserves every byte, including BOM, CRLF, and emoji.
  const original = Buffer.from("\uFEFFbaris satu\r\nbaris dua 😀\r\nakhir", "utf8");
  await page.getByTestId("import-file-input").setInputFiles({
    name: "data.xyz",
    mimeType: "application/octet-stream",
    buffer: original,
  });
  await expect(page.getByLabel("Nama file", { exact: true })).toHaveValue("data.xyz");
  await expect(page.getByText(/Format file tidak dikenal/)).toBeVisible();
  await expect(page.getByText(/Format tidak dikenal — konten dipertahankan/)).toBeVisible();
  await expect(codeEditor(page)).toContainText("baris satu");
  await expect(page.getByTestId("document-save-status")).toHaveText("Tersimpan Lokal");

  await page.getByRole("button", { name: "Aksi dokumen" }).click();
  await page.getByRole("menuitem", { name: /Ekspor \/ Cetak/ }).click();
  const exportDialog = page.getByRole("dialog", { name: "Ekspor / Cetak dokumen" });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    exportDialog.getByRole("button", { name: "File kode (konten asli)" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("data.xyz");
  const exportedBytes = readFileSync((await download.path())!);
  expect(exportedBytes.toString("hex")).toBe(original.toString("hex"));

  // Editing the unknown CRLF file still preserves CRLF and BOM on export.
  await codeEditor(page).click();
  await page.keyboard.press("Control+End");
  await page.keyboard.insertText("!");
  await expect(codeEditor(page)).toContainText("akhir!");
  await expect(page.getByTestId("document-save-status")).toHaveText("Tersimpan Lokal");
  await page.getByRole("button", { name: "Aksi dokumen" }).click();
  await page.getByRole("menuitem", { name: /Ekspor \/ Cetak/ }).click();
  const editedDialog = page.getByRole("dialog", { name: "Ekspor / Cetak dokumen" });
  const [editedDownload] = await Promise.all([
    page.waitForEvent("download"),
    editedDialog.getByRole("button", { name: "File kode (konten asli)" }).click(),
  ]);
  const expectedEdited = Buffer.from("\uFEFFbaris satu\r\nbaris dua 😀\r\nakhir!", "utf8");
  expect(readFileSync((await editedDownload.path())!).toString("hex")).toBe(
    expectedEdited.toString("hex"),
  );

  // Binary files are rejected with an explicit message and are not added.
  await page.getByTestId("import-file-input").setInputFiles({
    name: "arsip.bin",
    mimeType: "application/octet-stream",
    buffer: Buffer.from([0x50, 0x4b, 0x00, 0x01]),
  });
  await expect(page.getByRole("alert")).toContainText("biner");
  await expect(sidebar.getByRole("button", { name: /arsip\.bin/ })).toHaveCount(0);
  await expect(sidebar.getByRole("button", { name: /data\.xyz/ })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);
});

test("mobile and tablet layouts expose the keyboard accessory bar without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/notepad");
  await expect(page.getByRole("heading", { name: "Professional Notepad", level: 1 })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);

  await page.getByRole("button", { name: "Buka daftar dokumen" }).first().click();
  const docDialog = page.getByRole("dialog", { name: "Dokumen lokal" });
  await expect(docDialog).toBeVisible();
  await docDialog.getByRole("button", { name: "Catatan Markdown baru" }).click();
  await expect(docDialog).toBeHidden();
  await expect(page.getByLabel("Judul dokumen")).toHaveValue("Catatan Markdown");
  const accessory = page.getByRole("toolbar", { name: "Bantuan keyboard editor" });
  await expect(accessory).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);
  const editor = codeEditor(page);
  await editor.click();
  await accessory.getByRole("button", { name: "Sisipkan heading" }).click();
  await accessory.getByRole("button", { name: "Sisipkan tebal" }).click();
  await expect(editor).toContainText("**tebal**");
  await expect(editor).toContainText("##");
  await accessory.getByRole("button", { name: "Cari" }).click();
  await expect(page.getByRole("region", { name: "Cari dan ganti" })).toBeVisible();
  await page.getByRole("button", { name: "Tutup pencarian" }).click();

  await page.getByRole("button", { name: "Tutup tab Catatan Markdown" }).click();
  await page.getByRole("button", { name: "Buka daftar dokumen" }).first().click();
  const docDialog2 = page.getByRole("dialog", { name: "Dokumen lokal" });
  await docDialog2.getByRole("button", { name: "Catatan Plain Text baru" }).click();
  await expect(page.getByLabel("Judul dokumen")).toHaveValue("Catatan Plain Text");
  const plainEditor = codeEditor(page);
  await plainEditor.click();
  await accessory.getByRole("button", { name: "Sisipkan tab" }).click();
  await plainEditor.press("a");
  await expect(plainEditor).toContainText("a");
  await expect(plainEditor).toContainText(/\s{2}a/);
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);

  // Mobile Code Editor with explorer dialog and keyboard accessory bar.
  await page.goto("/code-editor");
  await expect(
    page.getByRole("heading", { name: "Professional Code Editor", level: 1 }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Buka explorer file" }).first().click();
  const explorerDialog = page.getByRole("dialog", { name: "File lokal" });
  await expect(explorerDialog).toBeVisible();
  await explorerDialog.getByLabel("Nama file baru").fill("mobile.ts");
  await explorerDialog.getByRole("button", { name: "Buat" }).click();
  await expect(explorerDialog).toBeHidden();
  await expect(page.getByLabel("Nama file", { exact: true })).toHaveValue("mobile.ts");
  const codeAccessory = page.getByRole("toolbar", { name: "Bantuan keyboard editor" });
  await expect(codeAccessory).toBeVisible();
  await codeEditor(page).click();
  await codeAccessory.getByRole("button", { name: "Sisipkan kurung kurawal" }).click();
  await expect(codeEditor(page)).toContainText("{}");
  await expect(page.getByLabel("Bahasa")).toHaveValue("typescript");
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);

  // Tablet layout shows the responsive editor and file explorer without overflow.
  await page.setViewportSize({ width: 820, height: 1180 });
  await expect(page.getByLabel("Nama file", { exact: true })).toHaveValue("mobile.ts");
  await expect(codeEditor(page)).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Buka explorer file" }).first().click();
  await expect(page.getByRole("dialog", { name: "File lokal" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "File lokal" })).toBeHidden();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);
});

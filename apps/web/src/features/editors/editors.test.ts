import { describe, expect, it, vi } from "vitest";
import {
  detectLanguage,
  extensionForLanguage,
  isKnownFilename,
  languageForFilename,
  languageOptionsForSelect,
  LARGE_DOCUMENT_THRESHOLD,
  shouldHighlightDocument,
  PLAINTEXT_LANGUAGE,
} from "./languages.js";
import {
  buildMarkdownExportHtml,
  highlightCodeBlock,
  renderMarkdownToSafeHtml,
} from "./markdown.js";
import {
  buildRichTextExportHtml,
  richTextToPlainText,
  sanitizeRichTextHtml,
} from "./rich-text.js";
import {
  compileSearchPattern,
  countMatches,
  findTextMatches,
  replaceAllText,
} from "./search.js";
import {
  applyLineEnding,
  countLines,
  countTextStats,
  detectLineEnding,
  lineEndingLabel,
  toLf,
} from "./text-stats.js";
import {
  clearRecoverySnapshot,
  readRecoverySnapshot,
  recoveryDiffersFromDocument,
  recoveryStorageKey,
  saveRecoverySnapshot,
  type RecoverySnapshot,
  type RecoveryStorage,
} from "./recovery.js";
import {
  buildExportArtifact,
  downloadExportArtifact,
  exportKindsForFormat,
  ImportValidationError,
  filenameForDocument,
  parseImportedFileBytes,
  printExportArtifact,
} from "./import-export.js";

function encode(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

function expectImportError(bytes: Uint8Array, name = "file.bin", workspace: "code" | "notepad" = "code") {
  try {
    parseImportedFileBytes(bytes, name, workspace);
    throw new Error("expected import to fail");
  } catch (error) {
    expect(error).toBeInstanceOf(ImportValidationError);
    return error as ImportValidationError;
  }
}

describe("language registry and detection", () => {
  it("maps every approved language extension and special filename", () => {
    const cases: Array<[string, string | null]> = [
      ["index.html", "html"],
      ["style.css", "css"],
      ["app.js", "javascript"],
      ["app.jsx", "jsx"],
      ["app.ts", "typescript"],
      ["app.tsx", "tsx"],
      ["main.py", "python"],
      ["index.php", "php"],
      ["Main.java", "java"],
      ["main.go", "go"],
      ["Program.cs", "csharp"],
      ["main.rs", "rust"],
      ["main.c", "c"],
      ["main.cpp", "cpp"],
      ["boot.s", "assembly"],
      ["data.json", "json"],
      ["layout.xml", "xml"],
      ["config.yaml", "yaml"],
      ["config.yml", "yaml"],
      ["query.sql", "sql"],
      ["run.sh", "bash"],
      ["run.ps1", "powershell"],
      ["README.md", "markdown"],
      ["notes.txt", "plaintext"],
      ["Cargo.toml", "toml"],
      ["Dockerfile", "dockerfile"],
      ["dockerfile", "dockerfile"],
      ["gem.rb", "ruby"],
      ["main.swift", "swift"],
      ["Main.kt", "kotlin"],
      ["notes.unknownext", null],
    ];
    for (const [filename, expected] of cases) {
      expect(languageForFilename(filename), filename).toBe(expected);
    }
    expect(isKnownFilename("unknown.zzz")).toBe(false);
    expect(languageOptionsForSelect().map((item) => item.value)).toEqual(
      expect.arrayContaining(["plaintext", "html", "typescript", "python", "rust", "dockerfile"]),
    );
    expect(extensionForLanguage("typescript")).toBe(".ts");
    expect(extensionForLanguage("dockerfile")).toBe("");
  });

  it("detects language from filename first, then content hints, and allows manual fallback", () => {
    expect(detectLanguage("main.ts", "const x = 1;")).toBe("typescript");
    expect(detectLanguage("unknown", "def halo():\n  pass")).toBe(PLAINTEXT_LANGUAGE);
    expect(detectLanguage("script", "#!/usr/bin/env python3\nprint(1)")).toBe("python");
    expect(detectLanguage("script", "#!/bin/bash\necho hi")).toBe("bash");
    expect(detectLanguage("unknown.json", '{"a":1}')).toBe("json");
    expect(detectLanguage("readme", "# Judul\n\nIsi")).toBe("markdown");
    expect(detectLanguage("snippet", "<?php echo 'x';")).toBe("php");
    expect(detectLanguage("page", "<!DOCTYPE html><html></html>")).toBe("html");
    expect(detectLanguage("data", '{"bukan": json}')).toBe(PLAINTEXT_LANGUAGE);
  });

  it("disables heavy highlighting only above the large-document threshold", () => {
    expect(shouldHighlightDocument("x".repeat(LARGE_DOCUMENT_THRESHOLD))).toBe(true);
    expect(shouldHighlightDocument("x".repeat(LARGE_DOCUMENT_THRESHOLD + 1))).toBe(false);
  });
});

describe("markdown rendering and export", () => {
  it("renders GFM tables, task lists, and highlighted fenced code", () => {
    const html = renderMarkdownToSafeHtml(
      [
        "# Judul",
        "",
        "| Nama | Nilai |",
        "| --- | --- |",
        "| A | 1 |",
        "",
        "- [x] selesai",
        "- [ ] belum",
        "",
        "```ts",
        "const angka = 42;",
        "```",
      ].join("\n"),
    );
    expect(html).toContain("<h1>Judul</h1>");
    expect(html).toContain("<table>");
    expect(html).toContain("<th>Nama</th>");
    expect(html).toContain('type="checkbox"');
    expect(html).toContain("disabled");
    expect(html).toContain("hljs-keyword");
    expect(html).toContain("hljs-number");
    expect(highlightCodeBlock("const x = 1;", "ts")).toContain("hljs-keyword");
    expect(highlightCodeBlock("<script>", "not-a-language")).toBe("&lt;script&gt;");
  });

  it("sanitizes raw HTML, scripts, event handlers, remote images, and javascript links", () => {
    const html = renderMarkdownToSafeHtml(
      [
        "<script>alert('x')</script>",
        '<img src="https://tracker.example/x.png" onerror="alert(1)">',
        '<div style="background:url(javascript:alert(1))" onclick="alert(2)">teks</div>',
        "[klik](javascript:alert(1))",
        "[luar](https://example.com/page)",
        "[lokal](/files)",
        "",
        "`<b>aman</b>`",
      ].join("\n\n"),
    );
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toMatch(/<img/i);
    expect(html).not.toMatch(/onerror|onclick/i);
    expect(html).not.toMatch(/javascript:/i);
    expect(html).not.toMatch(/style=/i);
    expect(html).toContain('href="https://example.com/page"');
    expect(html).toContain('rel="noopener noreferrer nofollow"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('href="/files"');
    expect(html).toContain("rel=\"nofollow\"");
    expect(html).toContain("&lt;b&gt;aman&lt;/b&gt;");
  });

  it("builds a standalone script-free markdown export with escaped title", () => {
    const html = buildMarkdownExportHtml("Judul <x>", "# Halo\n\n<script>alert(1)</script>");
    expect(html).toContain("<!doctype html>");
    expect(html).toContain("<title>Judul &lt;x&gt;</title>");
    expect(html).toContain("<h1>Halo</h1>");
    expect(html).not.toMatch(/<script/i);
  });
});

describe("rich text sanitization and plain-text conversion", () => {
  it("keeps safe formatting and removes unsafe markup and styles", () => {
    const clean = sanitizeRichTextHtml(
      [
        '<h2 style="text-align: center; background: url(x); color: red">Judul</h2>',
        '<p onclick="alert(1)">Halo <strong>tebal</strong> <a href="https://example.com">tautan</a></p>',
        '<p><a href="javascript:alert(1)">jahat</a></p>',
        '<script>alert(1)</script><img src="https://example.com/a.png">',
        '<ul data-type="taskList"><li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked><span>tugas</span></label></li></ul>',
      ].join(""),
    );
    expect(clean).toContain("<h2");
    expect(clean).toContain("text-align: center");
    expect(clean).toContain("color: red");
    expect(clean).not.toContain("url(");
    expect(clean).not.toMatch(/onclick/i);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("<img");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain('rel="noopener noreferrer nofollow"');
    expect(clean).toContain('type="checkbox"');
    expect(clean).toContain("disabled");
  });

  it("converts rich content to plain text and exports sanitized HTML", () => {
    const text = richTextToPlainText(
      "<h1>Judul</h1><p>Paragraf <strong>satu</strong></p><ul><li>Butir A</li><li>Butir B</li></ul>",
    );
    expect(text).toContain("Judul");
    expect(text).toContain("Paragraf satu");
    expect(text).toContain("Butir A");
    expect(text).not.toContain("<");
    expect(richTextToPlainText("")).toBe("");
    const exported = buildRichTextExportHtml("Judul", '<p>Isi</p><script>alert(1)</script>');
    expect(exported).toContain("<!doctype html>");
    expect(exported).toContain("<p>Isi</p>");
    expect(exported).not.toContain("<script");
  });
});

describe("search and replace helpers", () => {
  const base = { regexp: false, caseSensitive: false };

  it("counts matches for plain, case-sensitive, and regex searches", () => {
    expect(countMatches("Kucing kucing KUCING", "kucing", base)).toBe(3);
    expect(countMatches("Kucing kucing KUCING", "kucing", { ...base, caseSensitive: true })).toBe(1);
    expect(countMatches("a1 b22 c333", "\\d+", { regexp: true, caseSensitive: false })).toBe(3);
    const invalid = compileSearchPattern("(", { regexp: true, caseSensitive: false });
    expect(invalid.pattern).toBeNull();
    expect(invalid.error).toBe("Pola regex tidak valid.");
    expect(countMatches("abc", "(", { regexp: true, caseSensitive: false })).toBe(0);
  });

  it("replaces literal dollar signs and regex capture groups safely", () => {
    const plain = replaceAllText("harga 10 dan 10", "10", "$5", base);
    expect(plain).toMatchObject({ text: "harga $5 dan $5", count: 2, error: null });
    const regex = replaceAllText("ani dan budi", "(\\w+) dan (\\w+)", "$2 & $1", {
      regexp: true,
      caseSensitive: false,
    });
    expect(regex).toMatchObject({ text: "budi & ani", count: 1, error: null });
    const invalid = replaceAllText("abc", "[", "x", { regexp: true, caseSensitive: false });
    expect(invalid).toMatchObject({ text: "abc", count: 0 });
    expect(invalid.error).toBe("Pola regex tidak valid.");
    expect(replaceAllText("abc", "", "x", base)).toMatchObject({ text: "abc", count: 0 });
  });

  it("finds matches per text segment without crossing formatting boundaries", () => {
    const matches = findTextMatches(
      [
        { from: 1, text: "Halo dunia" },
        { from: 20, text: "dunia baru" },
      ],
      "DUNIA",
      base,
    );
    expect(matches).toEqual([
      { from: 6, to: 11 },
      { from: 20, to: 25 },
    ]);
    expect(findTextMatches([{ from: 0, text: "abc" }], "(", { regexp: true, caseSensitive: false })).toEqual([]);
  });
});

describe("text statistics and line endings", () => {
  it("counts words, Unicode characters, and reading time", () => {
    expect(countTextStats("")).toEqual({ words: 0, characters: 0, readingMinutes: 0 });
    expect(countTextStats("Halo dunia 😀")).toEqual({
      words: 3,
      characters: 12,
      readingMinutes: 1,
    });
    expect(countTextStats(`${"kata ".repeat(401)}`).readingMinutes).toBe(3);
  });

  it("reports line-ending style and line count without modifying content", () => {
    expect(detectLineEnding("a\r\nb\r\nc")).toBe("crlf");
    expect(detectLineEnding("a\nb\nc")).toBe("lf");
    expect(detectLineEnding("a\rb\r")).toBe("cr");
    expect(detectLineEnding("tanpa baris baru")).toBe("none");
    expect(lineEndingLabel("a\r\nb")).toBe("CRLF");
    expect(lineEndingLabel("a\nb")).toBe("LF");
    expect(lineEndingLabel("a")).toBe("—");
    expect(countLines("")).toBe(1);
    expect(countLines("a\nb\n")).toBe(3);
    expect(countLines("a\r\nb")).toBe(2);
  });

  it("round-trips CRLF and CR edits so CodeMirror never silently rewrites line endings", () => {
    expect(toLf("a\r\nb\r\nc")).toBe("a\nb\nc");
    expect(toLf("a\rb")).toBe("a\nb");
    expect(toLf("a\nb")).toBe("a\nb");
    expect(applyLineEnding("a\r\nb\r\nc", "x\r\ny")).toBe("a\r\nb\r\nc");
    expect(applyLineEnding("a\nb\nc", "x\r\ny")).toBe("a\r\nb\r\nc");
    expect(applyLineEnding("a\nb", "x\ry")).toBe("a\rb");
    expect(applyLineEnding("a\rb", "x\ny")).toBe("a\nb");
    expect(applyLineEnding("\uFEFFbaris\r\nbaru", "\uFEFFbaris\r\nasli")).toBe(
      "\uFEFFbaris\r\nbaru",
    );
  });
});

describe("recovery snapshots", () => {
  function memoryStorage(): RecoveryStorage & { map: Map<string, string> } {
    const map = new Map<string, string>();
    return {
      map,
      getItem: (key) => map.get(key) ?? null,
      setItem: (key, value) => void map.set(key, value),
      removeItem: (key) => void map.delete(key),
    };
  }

  const snapshot: RecoverySnapshot = {
    scope: "guest",
    documentId: "doc-1",
    title: "Judul",
    content: "isi pemulihan",
    language: "plaintext",
    baseVersion: 2,
    savedAt: "2026-12-19T10:00:00.000Z",
  };

  it("saves, reads, and clears snapshots with an owner-scoped key", () => {
    const storage = memoryStorage();
    expect(saveRecoverySnapshot(snapshot, storage)).toBe(true);
    expect(storage.map.has(recoveryStorageKey("guest", "doc-1"))).toBe(true);
    expect(readRecoverySnapshot("guest", "doc-1", storage)).toEqual(snapshot);
    expect(readRecoverySnapshot("account:user-1", "doc-1", storage)).toBeNull();
    clearRecoverySnapshot("guest", "doc-1", storage);
    expect(readRecoverySnapshot("guest", "doc-1", storage)).toBeNull();
    expect(recoveryStorageKey("guest", "doc-1")).toBe("tbd:recovery:v1:guest:doc-1");
  });

  it("returns null for invalid JSON and never throws on storage failures", () => {
    const storage = memoryStorage();
    storage.map.set(recoveryStorageKey("guest", "doc-1"), "{rusak");
    expect(readRecoverySnapshot("guest", "doc-1", storage)).toBeNull();
    const throwing: RecoveryStorage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(saveRecoverySnapshot(snapshot, throwing)).toBe(false);
    expect(readRecoverySnapshot("guest", "doc-1", throwing)).toBeNull();
    expect(() => clearRecoverySnapshot("guest", "doc-1", throwing)).not.toThrow();
    expect(saveRecoverySnapshot(snapshot, null)).toBe(false);
  });

  it("detects whether a snapshot differs from the saved document", () => {
    expect(
      recoveryDiffersFromDocument(snapshot, {
        title: "Judul",
        content: "isi pemulihan",
        language: "plaintext",
      }),
    ).toBe(false);
    expect(
      recoveryDiffersFromDocument(snapshot, {
        title: "Judul",
        content: "isi tersimpan",
        language: "plaintext",
      }),
    ).toBe(true);
  });
});

describe("import validation and export artifacts", () => {
  it("preserves exact text bytes including CRLF, Unicode, and a UTF-8 BOM", () => {
    const original = "\uFEFFbaris satu\r\nbaris dua 😀\r\nakhir";
    const parsed = parseImportedFileBytes(encode(original), "data.mywidget", "code");
    expect(parsed.format).toBe("code");
    expect(parsed.language).toBe("plaintext");
    expect(parsed.unsupportedFormat).toBe(true);
    expect(parsed.originalFilename).toBe("data.mywidget");
    expect(parsed.title).toBe("data.mywidget");
    expect(parsed.content).toBe(original);
    expect(parsed.warnings.join(" ")).toContain("tidak dikenal");
  });

  it("routes known files without silent conversion", () => {
    const markdown = parseImportedFileBytes(encode("# Halo\r\n\r\nIsi"), "catatan.md", "notepad");
    expect(markdown).toMatchObject({
      format: "markdown",
      title: "catatan.md",
      content: "# Halo\r\n\r\nIsi",
      unsupportedFormat: false,
    });
    const plain = parseImportedFileBytes(encode("teks biasa\n"), "catatan.txt", "notepad");
    expect(plain).toMatchObject({ format: "plain-text", content: "teks biasa\n" });
    const html = parseImportedFileBytes(encode("<h1>Halo</h1>"), "halaman.html", "notepad");
    expect(html.format).toBe("code");
    expect(html.unsupportedFormat).toBe(false);
    expect(html.warnings.join(" ")).toContain("Code Editor");
    const code = parseImportedFileBytes(encode("const x = 1;\r\n"), "app.ts", "code");
    expect(code).toMatchObject({ format: "code", language: "typescript", content: "const x = 1;\r\n" });
    const unknownNotepad = parseImportedFileBytes(encode("isi"), "berkas.xyz", "notepad");
    expect(unknownNotepad).toMatchObject({ format: "code", unsupportedFormat: true });
  });

  it("rejects empty, binary, invalid UTF-8, and oversized files without changing content", () => {
    expect(expectImportError(new Uint8Array(), "kosong.txt").message).toContain("File kosong");
    expectImportError(encode("abc"), "   ");
    expect(expectImportError(encode("abc"), "folder/").message).toContain("Nama file kosong");
    expect(expectImportError(new Uint8Array([0x50, 0x4b, 0x00, 0x01]), "arsip.zip").message).toContain(
      "biner",
    );
    expectImportError(new Uint8Array([0xc3, 0x28]), "rusak.txt");
    const huge = new Uint8Array(2_000_001);
    expect(expectImportError(huge, "besar.log").message).toContain("terlalu besar");
    expect(
      parseImportedFileBytes(encode("x".repeat(2_000_000)), "pas.log", "code").content.length,
    ).toBe(2_000_000);
  });

  it("builds honest export artifacts for each format", () => {
    const markdown = buildExportArtifact(
      { title: "Catatan", format: "markdown", content: "# Halo", language: "plaintext" },
      "md",
    );
    expect(markdown).toMatchObject({ filename: "Catatan.md", mode: "download" });
    expect(markdown.content).toBe("# Halo");

    const markdownHtml = buildExportArtifact(
      { title: "Catatan", format: "markdown", content: "# Halo", language: "plaintext" },
      "html",
    );
    expect(markdownHtml.content).toContain("<h1>Halo</h1>");

    const rich = buildExportArtifact(
      { title: "Rich", format: "rich-text", content: "<p>Halo</p>", language: "plaintext" },
      "txt",
    );
    expect(rich).toMatchObject({ filename: "Rich.txt", mime: "text/plain;charset=utf-8" });
    expect(rich.content).toBe("Halo");

    const richPrint = buildExportArtifact(
      { title: "Rich", format: "rich-text", content: "<p>Halo</p>", language: "plaintext" },
      "print-rich",
    );
    expect(richPrint.mode).toBe("print");

    const code = buildExportArtifact(
      { title: "program", format: "code", content: "const x = 1;\n", language: "typescript" },
      "code",
    );
    expect(code).toMatchObject({ filename: "program.ts", mode: "download" });
    expect(code.content).toBe("const x = 1;\n");

    const unknown = buildExportArtifact(
      {
        title: "berkas.xyz",
        format: "code",
        content: "apa adanya",
        language: "plaintext",
        originalFilename: "berkas.xyz",
        unsupportedFormat: true,
      },
      "code",
    );
    expect(unknown.filename).toBe("berkas.xyz");
    expect(unknown.content).toBe("apa adanya");
    expect(filenameForDocument({ title: "a/b:c", format: "plain-text", content: "", language: "plaintext" })).toBe(
      "a-b-c",
    );
    expect(exportKindsForFormat("rich-text").map((item) => item.kind)).toEqual([
      "html",
      "txt",
      "print-rich",
    ]);
    expect(exportKindsForFormat("plain-text").map((item) => item.kind)).toEqual(["txt"]);
    expect(exportKindsForFormat("code").map((item) => item.kind)).toEqual(["code"]);
  });

  it("triggers browser download for export artifacts", () => {
    const createObjectURL = vi.fn(() => "blob:test");
    const revokeObjectURL = vi.fn();
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    try {
      downloadExportArtifact({
        filename: "uji.txt",
        mime: "text/plain;charset=utf-8",
        content: "isi",
        mode: "download",
      });
      expect(createObjectURL).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalled();
    } finally {
      clickSpy.mockRestore();
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
    }
  });

  it("opens a print popup, isolates the opener before writing sanitized HTML, and triggers print", () => {
    const artifact = buildExportArtifact(
      {
        title: "Judul",
        format: "markdown",
        content: "# Halo\n\n<script>alert('jahat')</script>\n\n[luar](https://example.com/page)",
        language: "plaintext",
      },
      "print-markdown",
    );
    const events: string[] = [];
    const written: string[] = [];
    let opener: unknown = window;
    const popup = {
      get opener() {
        return opener;
      },
      set opener(value: unknown) {
        opener = value;
        events.push("opener-isolated");
      },
      document: {
        open: () => events.push("document.open"),
        write: (html: string) => {
          events.push("document.write");
          written.push(html);
        },
        close: () => events.push("document.close"),
      },
      focus: () => events.push("focus"),
      print: () => events.push("print"),
    };
    const originalOpen = window.open;
    const openMock = vi.fn(() => {
      events.push("window.open");
      return popup;
    });
    window.open = openMock as unknown as typeof window.open;
    vi.useFakeTimers();
    try {
      expect(printExportArtifact(artifact)).toBe(true);
      expect(openMock).toHaveBeenCalledWith("", "_blank");
      expect(popup.opener).toBeNull();
      expect(events).toEqual([
        "window.open",
        "opener-isolated",
        "document.open",
        "document.write",
        "document.close",
        "focus",
      ]);
      expect(written).toEqual([artifact.content]);
      expect(written[0]).toContain("<h1>Halo</h1>");
      expect(written[0]).toContain('href="https://example.com/page"');
      expect(written[0]).toContain('rel="noopener noreferrer nofollow"');
      expect(written[0]).not.toMatch(/<script/i);
      expect(written[0]).not.toContain("alert('jahat')");
      expect(events).not.toContain("print");
      vi.advanceTimersByTime(50);
      expect(events.filter((event) => event === "print")).toHaveLength(1);
    } finally {
      vi.useRealTimers();
      window.open = originalOpen;
    }
  });

  it("reports a blocked popup when printing cannot open a window", () => {
    const originalOpen = window.open;
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => undefined);
    window.open = vi.fn(() => null);
    try {
      expect(
        printExportArtifact({
          filename: "uji.html",
          mime: "text/html",
          content: "<p>cetak</p>",
          mode: "print",
        }),
      ).toBe(false);
    } finally {
      window.open = originalOpen;
      printSpy.mockRestore();
    }
  });
});

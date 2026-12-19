import type { Extension } from "@codemirror/state";
import { StreamLanguage, type StreamParser } from "@codemirror/language";

export interface LanguageInfo {
  id: string;
  label: string;
  /** Lower-case file extensions including the dot. */
  extensions: string[];
  /** Exact lower-case file names such as "dockerfile". */
  filenames?: string[];
  mime: string;
  /** highlight.js language name used for Markdown fenced code blocks. */
  hljs: string | null;
}

export const PLAINTEXT_LANGUAGE = "plaintext";

/**
 * Supported syntax highlighting languages. This covers the PRD language list
 * (HTML, CSS, JS, TS, Python, PHP, Java, Go, C#, Rust, C/C++, Assembly, JSON,
 * XML, YAML, SQL, Bash/Shell, PowerShell, Markdown, TOML, Dockerfile, Ruby,
 * Swift, Kotlin) plus JSX/TSX. Language services (LSP, IntelliSense, diagnostics)
 * are NOT part of this registry and are not active in Stage 02.
 */
export const LANGUAGES: LanguageInfo[] = [
  {
    id: PLAINTEXT_LANGUAGE,
    label: "Plain Text",
    extensions: [".txt", ".log"],
    mime: "text/plain",
    hljs: null,
  },
  {
    id: "html",
    label: "HTML",
    extensions: [".html", ".htm"],
    mime: "text/html",
    hljs: "xml",
  },
  { id: "css", label: "CSS", extensions: [".css"], mime: "text/css", hljs: "css" },
  {
    id: "javascript",
    label: "JavaScript",
    extensions: [".js", ".mjs", ".cjs"],
    mime: "text/javascript",
    hljs: "javascript",
  },
  {
    id: "jsx",
    label: "JavaScript (JSX)",
    extensions: [".jsx"],
    mime: "text/jsx",
    hljs: "javascript",
  },
  {
    id: "typescript",
    label: "TypeScript",
    extensions: [".ts"],
    mime: "text/typescript",
    hljs: "typescript",
  },
  {
    id: "tsx",
    label: "TypeScript (TSX)",
    extensions: [".tsx"],
    mime: "text/tsx",
    hljs: "typescript",
  },
  { id: "python", label: "Python", extensions: [".py"], mime: "text/x-python", hljs: "python" },
  { id: "php", label: "PHP", extensions: [".php"], mime: "application/x-httpd-php", hljs: "php" },
  { id: "java", label: "Java", extensions: [".java"], mime: "text/x-java", hljs: "java" },
  { id: "go", label: "Go", extensions: [".go"], mime: "text/x-go", hljs: "go" },
  { id: "csharp", label: "C#", extensions: [".cs"], mime: "text/x-csharp", hljs: "csharp" },
  { id: "rust", label: "Rust", extensions: [".rs"], mime: "text/x-rust", hljs: "rust" },
  { id: "c", label: "C", extensions: [".c", ".h"], mime: "text/x-c", hljs: "c" },
  {
    id: "cpp",
    label: "C++",
    extensions: [".cpp", ".cc", ".cxx", ".hpp", ".hh"],
    mime: "text/x-c++",
    hljs: "cpp",
  },
  {
    id: "assembly",
    label: "Assembly (GAS)",
    extensions: [".s", ".asm"],
    mime: "text/x-asm",
    hljs: "x86asm",
  },
  { id: "json", label: "JSON", extensions: [".json"], mime: "application/json", hljs: "json" },
  { id: "xml", label: "XML", extensions: [".xml", ".svg"], mime: "application/xml", hljs: "xml" },
  {
    id: "yaml",
    label: "YAML",
    extensions: [".yaml", ".yml"],
    mime: "application/yaml",
    hljs: "yaml",
  },
  { id: "sql", label: "SQL", extensions: [".sql"], mime: "application/sql", hljs: "sql" },
  {
    id: "bash",
    label: "Bash",
    extensions: [".sh", ".bash"],
    filenames: [".bashrc", ".bash_profile"],
    mime: "application/x-sh",
    hljs: "bash",
  },
  {
    id: "shell",
    label: "Shell",
    extensions: [".zsh", ".ksh"],
    filenames: [".zshrc", ".profile"],
    mime: "application/x-shellscript",
    hljs: "bash",
  },
  {
    id: "powershell",
    label: "PowerShell",
    extensions: [".ps1", ".psm1", ".psd1"],
    mime: "text/x-powershell",
    hljs: "powershell",
  },
  {
    id: "markdown",
    label: "Markdown",
    extensions: [".md", ".markdown"],
    mime: "text/markdown",
    hljs: "markdown",
  },
  { id: "toml", label: "TOML", extensions: [".toml"], mime: "application/toml", hljs: "ini" },
  {
    id: "dockerfile",
    label: "Dockerfile",
    extensions: [".dockerfile"],
    filenames: ["dockerfile"],
    mime: "text/x-dockerfile",
    hljs: "dockerfile",
  },
  { id: "ruby", label: "Ruby", extensions: [".rb"], mime: "text/x-ruby", hljs: "ruby" },
  { id: "swift", label: "Swift", extensions: [".swift"], mime: "text/x-swift", hljs: "swift" },
  { id: "kotlin", label: "Kotlin", extensions: [".kt", ".kts"], mime: "text/x-kotlin", hljs: "kotlin" },
];

const languageById = new Map(LANGUAGES.map((language) => [language.id, language]));
const extensionToLanguage = new Map<string, string>();
for (const language of LANGUAGES) {
  for (const extension of language.extensions) extensionToLanguage.set(extension, language.id);
}

/** Documents larger than this skip heavy syntax parsers to keep editing responsive. */
export const LARGE_DOCUMENT_THRESHOLD = 500_000;
export const MAX_IMPORT_BYTES = 2_000_000;

export function getLanguageInfo(id: string): LanguageInfo {
  return languageById.get(id) ?? LANGUAGES[0]!;
}

export function getLanguageLabel(id: string): string {
  return getLanguageInfo(id).label;
}

export function listLanguages(): LanguageInfo[] {
  return LANGUAGES;
}

export function languageForFilename(filename: string): string | null {
  const base = filename.trim().toLowerCase().split(/[\\/]/).pop() ?? "";
  if (!base) return null;
  for (const language of LANGUAGES) {
    if (language.filenames?.includes(base)) return language.id;
  }
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return null;
  return extensionToLanguage.get(base.slice(dot)) ?? null;
}

export function isKnownFilename(filename: string): boolean {
  return languageForFilename(filename) !== null;
}

/**
 * Best-effort language detection. Filename extension wins; content heuristics
 * are only a hint and the user can always choose the language manually.
 */
export function detectLanguage(filename: string, content: string): string {
  const byFilename = languageForFilename(filename);
  if (byFilename) return byFilename;
  const sample = content.slice(0, 2000);
  const trimmed = sample.trimStart();
  if (!trimmed) return PLAINTEXT_LANGUAGE;
  if (/^<\?php\b/i.test(trimmed)) return "php";
  if (/^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed)) return "html";
  if (/^<\?xml\b/i.test(trimmed)) return "xml";
  const shebang = sample.match(/^#!\s*(?:\/usr\/bin\/env\s+)?([^\s]+)/);
  if (shebang) {
    const interpreter = (shebang[1] ?? "").toLowerCase().split("/").pop() ?? "";
    if (interpreter.startsWith("python")) return "python";
    if (interpreter === "bash") return "bash";
    if (interpreter === "sh" || interpreter === "zsh" || interpreter === "dash") return "shell";
    if (interpreter === "node" || interpreter === "nodejs") return "javascript";
    if (interpreter === "pwsh" || interpreter === "powershell") return "powershell";
    if (interpreter === "ruby") return "ruby";
  }
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      JSON.parse(trimmed);
      return "json";
    } catch {
      // Not JSON; keep checking other hints.
    }
  }
  if (/^#{1,6}\s+\S/m.test(trimmed)) return "markdown";
  return PLAINTEXT_LANGUAGE;
}

export function shouldHighlightDocument(content: string): boolean {
  return content.length <= LARGE_DOCUMENT_THRESHOLD;
}

export function extensionForLanguage(id: string): string {
  const language = languageById.get(id);
  if (!language) return ".txt";
  if (language.id === "dockerfile") return "";
  return language.extensions[0] ?? ".txt";
}

const languageCache = new Map<string, Promise<Extension>>();

const LEGACY_MODES: Record<
  string,
  () => Promise<{ default?: StreamParser<unknown> } & Record<string, StreamParser<unknown>>>
> = {
  go: () => import("@codemirror/legacy-modes/mode/go"),
  ruby: () => import("@codemirror/legacy-modes/mode/ruby"),
  shell: () => import("@codemirror/legacy-modes/mode/shell"),
  powershell: () => import("@codemirror/legacy-modes/mode/powershell"),
  swift: () => import("@codemirror/legacy-modes/mode/swift"),
  toml: () => import("@codemirror/legacy-modes/mode/toml"),
  dockerfile: () => import("@codemirror/legacy-modes/mode/dockerfile"),
  assembly: () => import("@codemirror/legacy-modes/mode/gas"),
};

const LEGACY_EXPORT_NAMES: Record<string, string> = {
  go: "go",
  ruby: "ruby",
  shell: "shell",
  powershell: "powerShell",
  swift: "swift",
  toml: "toml",
  dockerfile: "dockerFile",
  assembly: "gas",
};

async function defineLegacyMode(id: string): Promise<Extension> {
  const loader = LEGACY_MODES[id];
  if (!loader) return [];
  const module = await loader();
  const exportName = LEGACY_EXPORT_NAMES[id] ?? id;
  const parser =
    (module as Record<string, StreamParser<unknown> | undefined>)[exportName] ??
    (module as Record<string, StreamParser<unknown> | undefined>)[id];
  if (!parser) return [];
  return StreamLanguage.define(parser);
}

async function loadLanguage(id: string): Promise<Extension> {
  switch (id) {
    case "html": {
      const { html } = await import("@codemirror/lang-html");
      return html({ matchClosingTags: true, autoCloseTags: true });
    }
    case "css": {
      const { css } = await import("@codemirror/lang-css");
      return css();
    }
    case "javascript": {
      const { javascript } = await import("@codemirror/lang-javascript");
      return javascript({ jsx: true });
    }
    case "jsx": {
      const { javascript } = await import("@codemirror/lang-javascript");
      return javascript({ jsx: true, typescript: false });
    }
    case "typescript":
    case "tsx": {
      const { javascript } = await import("@codemirror/lang-javascript");
      return javascript({ jsx: true, typescript: true });
    }
    case "python": {
      const { python } = await import("@codemirror/lang-python");
      return python();
    }
    case "php": {
      const { php } = await import("@codemirror/lang-php");
      return php();
    }
    case "java": {
      const { java } = await import("@codemirror/lang-java");
      return java();
    }
    case "rust": {
      const { rust } = await import("@codemirror/lang-rust");
      return rust();
    }
    case "c":
    case "cpp": {
      const { cpp } = await import("@codemirror/lang-cpp");
      return cpp();
    }
    case "json": {
      const { json } = await import("@codemirror/lang-json");
      return json();
    }
    case "xml": {
      const { xml } = await import("@codemirror/lang-xml");
      return xml();
    }
    case "yaml": {
      const { yaml } = await import("@codemirror/lang-yaml");
      return yaml();
    }
    case "sql": {
      const { sql } = await import("@codemirror/lang-sql");
      return sql();
    }
    case "markdown": {
      const { markdown } = await import("@codemirror/lang-markdown");
      return markdown();
    }
    case "bash": {
      const { shell } = await import("@codemirror/legacy-modes/mode/shell");
      return StreamLanguage.define(shell);
    }
    case "csharp": {
      const { csharp } = await import("@codemirror/legacy-modes/mode/clike");
      return StreamLanguage.define(csharp);
    }
    case "kotlin": {
      const { kotlin } = await import("@codemirror/legacy-modes/mode/clike");
      return StreamLanguage.define(kotlin);
    }
    default:
      return defineLegacyMode(id);
  }
}

/** Loads the CodeMirror parser/highlighting extension; falls back to plain text. */
export function loadLanguageExtension(id: string): Promise<Extension> {
  if (id === PLAINTEXT_LANGUAGE) return Promise.resolve([]);
  const cached = languageCache.get(id);
  if (cached) return cached;
  const promise = loadLanguage(id).catch(() => [] as Extension);
  languageCache.set(id, promise);
  return promise;
}

export function languageOptionsForSelect(): Array<{ value: string; label: string }> {
  return LANGUAGES.map((language) => ({ value: language.id, label: language.label }));
}

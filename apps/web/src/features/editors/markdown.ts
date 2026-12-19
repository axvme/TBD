import DOMPurify from "dompurify";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import c from "highlight.js/lib/languages/c";
import cpp from "highlight.js/lib/languages/cpp";
import csharp from "highlight.js/lib/languages/csharp";
import css from "highlight.js/lib/languages/css";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import go from "highlight.js/lib/languages/go";
import ini from "highlight.js/lib/languages/ini";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import kotlin from "highlight.js/lib/languages/kotlin";
import markdown from "highlight.js/lib/languages/markdown";
import php from "highlight.js/lib/languages/php";
import plaintext from "highlight.js/lib/languages/plaintext";
import powershell from "highlight.js/lib/languages/powershell";
import python from "highlight.js/lib/languages/python";
import ruby from "highlight.js/lib/languages/ruby";
import rust from "highlight.js/lib/languages/rust";
import sql from "highlight.js/lib/languages/sql";
import swift from "highlight.js/lib/languages/swift";
import typescript from "highlight.js/lib/languages/typescript";
import x86asm from "highlight.js/lib/languages/x86asm";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("c", c);
hljs.registerLanguage("cpp", cpp);
hljs.registerLanguage("csharp", csharp);
hljs.registerLanguage("css", css);
hljs.registerLanguage("dockerfile", dockerfile);
hljs.registerLanguage("go", go);
hljs.registerLanguage("ini", ini);
hljs.registerLanguage("java", java);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("kotlin", kotlin);
hljs.registerLanguage("markdown", markdown);
hljs.registerLanguage("php", php);
hljs.registerLanguage("plaintext", plaintext);
hljs.registerLanguage("powershell", powershell);
hljs.registerLanguage("python", python);
hljs.registerLanguage("ruby", ruby);
hljs.registerLanguage("rust", rust);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("swift", swift);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("x86asm", x86asm);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("yaml", yaml);

const HLJS_ALIASES: Record<string, string> = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  ps1: "powershell",
  cs: "csharp",
  "c++": "cpp",
  "c#": "csharp",
  asm: "x86asm",
  md: "markdown",
  yml: "yaml",
  toml: "ini",
  html: "xml",
  svg: "xml",
  text: "plaintext",
  txt: "plaintext",
};

function resolveHljsLanguage(language: string): string | null {
  const normalized = language.trim().toLowerCase();
  if (!normalized) return null;
  const candidate = HLJS_ALIASES[normalized] ?? normalized;
  return hljs.getLanguage(candidate) ? candidate : null;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Highlights a fenced code block for Markdown preview/export. */
export function highlightCodeBlock(code: string, language: string): string {
  const resolved = resolveHljsLanguage(language);
  if (!resolved) return escapeHtml(code);
  try {
    return hljs.highlight(code, { language: resolved, ignoreIllegals: true }).value;
  } catch {
    return escapeHtml(code);
  }
}

const markdownParser = new Marked(
  markedHighlight({
    emptyLangClass: "hljs",
    langPrefix: "hljs language-",
    highlight(code, lang) {
      return highlightCodeBlock(code, lang);
    },
  }),
);
markdownParser.use({
  gfm: true,
  breaks: false,
});

const FORBIDDEN_MARKDOWN_TAGS = [
  "script",
  "style",
  "iframe",
  "frame",
  "frameset",
  "object",
  "embed",
  "applet",
  "form",
  "button",
  "textarea",
  "select",
  "option",
  "link",
  "meta",
  "base",
  "img",
  "video",
  "audio",
  "source",
  "track",
  "canvas",
];

function sanitizeRenderedMarkdown(rawHtml: string): string {
  const clean = DOMPurify.sanitize(rawHtml, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: FORBIDDEN_MARKDOWN_TAGS,
    FORBID_ATTR: ["style", "srcset", "formaction", "onerror"],
    ADD_ATTR: ["target", "rel", "disabled", "checked", "type", "colspan", "rowspan", "align"],
  });
  if (typeof DOMParser === "undefined") return clean;
  const parsed = new DOMParser().parseFromString(`<div id="tbd-root">${clean}</div>`, "text/html");
  const root = parsed.getElementById("tbd-root");
  if (!root) return clean;
  for (const anchor of Array.from(root.querySelectorAll("a"))) {
    const href = anchor.getAttribute("href") ?? "";
    if (/^https?:\/\//i.test(href)) {
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noopener noreferrer nofollow");
    } else {
      anchor.removeAttribute("target");
      anchor.setAttribute("rel", "nofollow");
    }
  }
  for (const input of Array.from(root.querySelectorAll("input"))) {
    if ((input.getAttribute("type") ?? "").toLowerCase() !== "checkbox") {
      input.remove();
      continue;
    }
    input.setAttribute("disabled", "");
    input.removeAttribute("name");
  }
  return root.innerHTML;
}

/**
 * Renders CommonMark + GFM to sanitized HTML. Raw HTML is sanitized, scripts and
 * event handlers are removed, remote images are not loaded, and external links
 * open with noopener/noreferrer.
 */
export function renderMarkdownToSafeHtml(markdown: string): string {
  const rendered = markdownParser.parse(markdown, { async: false, gfm: true }) as string;
  return sanitizeRenderedMarkdown(rendered);
}

const EXPORT_STYLES = `
:root { color-scheme: light; }
body { margin: 0; padding: 32px; font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; line-height: 1.6; color: #1f2328; background: #ffffff; }
main { max-width: 860px; margin: 0 auto; }
h1,h2,h3,h4,h5,h6 { line-height: 1.25; margin-top: 1.4em; }
pre { padding: 12px 14px; overflow-x: auto; border: 1px solid #d0d7de; border-radius: 8px; background: #f6f8fa; }
code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.92em; }
:not(pre) > code { padding: 2px 5px; border-radius: 4px; background: #f6f8fa; }
table { border-collapse: collapse; width: 100%; margin: 1em 0; }
th, td { border: 1px solid #d0d7de; padding: 6px 10px; text-align: left; vertical-align: top; }
blockquote { margin-left: 0; padding-left: 14px; border-left: 3px solid #d0d7de; color: #59636e; }
a { color: #0969da; }
input[type="checkbox"] { margin-right: 6px; }
.hljs-comment, .hljs-quote { color: #6a737d; }
.hljs-keyword, .hljs-selector-tag, .hljs-literal { color: #cf222e; }
.hljs-string, .hljs-attr, .hljs-template-tag { color: #0a3069; }
.hljs-number, .hljs-built_in { color: #0550ae; }
.hljs-title, .hljs-section { color: #8250df; }
.hljs-type, .hljs-class .hljs-title { color: #953800; }
.tbd-rich-content table { border-collapse: collapse; width: 100%; }
.tbd-rich-content th, .tbd-rich-content td { border: 1px solid #d0d7de; padding: 6px 10px; }
.tbd-rich-content blockquote { border-left: 3px solid #d0d7de; padding-left: 14px; color: #59636e; }
@media print { body { padding: 0; } pre { white-space: pre-wrap; } }
`;

/** Wraps HTML content in a standalone, script-free document for export/print. */
export function wrapStandaloneHtml(title: string, bodyHtml: string): string {
  return [
    "<!doctype html>",
    '<html lang="id">',
    "<head>",
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    `<title>${escapeHtml(title)}</title>`,
    `<style>${EXPORT_STYLES}</style>`,
    "</head>",
    "<body>",
    `<main>${bodyHtml}</main>`,
    "</body>",
    "</html>",
  ].join("\n");
}

export function buildMarkdownExportHtml(title: string, markdown: string): string {
  return wrapStandaloneHtml(
    title,
    `<article class="tbd-markdown-content">${renderMarkdownToSafeHtml(markdown)}</article>`,
  );
}

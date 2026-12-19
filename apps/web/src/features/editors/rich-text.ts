import DOMPurify from "dompurify";
import { wrapStandaloneHtml } from "./markdown.js";

const ALLOWED_RICH_TAGS = [
  "p",
  "div",
  "span",
  "br",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "del",
  "mark",
  "code",
  "pre",
  "blockquote",
  "hr",
  "ul",
  "ol",
  "li",
  "label",
  "input",
  "a",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "colgroup",
  "col",
  "sub",
  "sup",
];

const ALLOWED_RICH_ATTRS = [
  "href",
  "target",
  "rel",
  "title",
  "style",
  "data-type",
  "data-checked",
  "data-color",
  "colspan",
  "rowspan",
  "colwidth",
  "type",
  "checked",
  "disabled",
  "align",
];

const SAFE_STYLE_PROPERTIES = new Set([
  "color",
  "background-color",
  "font-family",
  "font-size",
  "text-align",
]);

const SAFE_STYLE_VALUE = /^[\w\s#(),.%+\-"']+$/u;

function filterStyleAttribute(style: string): string {
  const safe: string[] = [];
  for (const declaration of style.split(";")) {
    const separator = declaration.indexOf(":");
    if (separator <= 0) continue;
    const property = declaration.slice(0, separator).trim().toLowerCase();
    const value = declaration.slice(separator + 1).trim();
    if (!SAFE_STYLE_PROPERTIES.has(property)) continue;
    if (!value || !SAFE_STYLE_VALUE.test(value)) continue;
    if (/url|expression|javascript|@import/i.test(value)) continue;
    safe.push(`${property}: ${value}`);
  }
  return safe.join("; ");
}

/**
 * Sanitizes Rich Text HTML before display, save, or export. Scripts, event
 * handlers, remote images, and unsafe CSS are removed. Unknown tags are not
 * silently converted for other document formats; this sanitizer is used only
 * for Rich Text HTML.
 */
export function sanitizeRichTextHtml(html: string): string {
  if (!html) return "";
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ALLOWED_RICH_TAGS,
    ALLOWED_ATTR: ALLOWED_RICH_ATTRS,
    ALLOW_DATA_ATTR: true,
    FORBID_ATTR: ["srcset", "onerror", "formaction"],
  });
  if (typeof DOMParser === "undefined") return clean;
  const parsed = new DOMParser().parseFromString(`<div id="tbd-root">${clean}</div>`, "text/html");
  const root = parsed.getElementById("tbd-root");
  if (!root) return clean;

  for (const element of Array.from(root.querySelectorAll("*"))) {
    const style = element.getAttribute("style");
    if (style !== null) {
      const filtered = filterStyleAttribute(style);
      if (filtered) element.setAttribute("style", filtered);
      else element.removeAttribute("style");
    }
    const tag = element.tagName.toLowerCase();
    if (tag === "a") {
      const href = element.getAttribute("href")?.trim() ?? "";
      const isHttp = /^https?:\/\//i.test(href);
      const isMail = /^mailto:/i.test(href);
      if (!isHttp && !isMail) {
        element.removeAttribute("href");
        element.removeAttribute("target");
        element.setAttribute("rel", "nofollow");
      } else if (isHttp) {
        element.setAttribute("target", "_blank");
        element.setAttribute("rel", "noopener noreferrer nofollow");
      } else {
        element.removeAttribute("target");
        element.setAttribute("rel", "nofollow");
      }
    } else if (tag === "input") {
      if ((element.getAttribute("type") ?? "").toLowerCase() !== "checkbox") {
        element.remove();
        continue;
      }
      element.setAttribute("disabled", "");
      element.removeAttribute("name");
    }
  }
  return root.innerHTML;
}

const BLOCK_TAGS = new Set([
  "p",
  "div",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "li",
  "blockquote",
  "pre",
  "tr",
  "table",
  "ul",
  "ol",
  "hr",
]);

/** Converts sanitized Rich Text HTML to plain text for TXT export/counts. */
export function richTextToPlainText(html: string): string {
  const sanitized = sanitizeRichTextHtml(html);
  if (!sanitized) return "";
  if (typeof DOMParser === "undefined") {
    return sanitized.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  const parsed = new DOMParser().parseFromString(
    `<div id="tbd-root">${sanitized}</div>`,
    "text/html",
  );
  const root = parsed.getElementById("tbd-root");
  if (!root) return "";
  let output = "";
  const walk = (node: Node): void => {
    if (node.nodeType === 3) {
      output += node.textContent ?? "";
      return;
    }
    if (node.nodeType !== 1) return;
    const element = node as Element;
    const tag = element.tagName.toLowerCase();
    if (tag === "br") {
      output += "\n";
      return;
    }
    if (tag === "input" && (element.getAttribute("type") ?? "").toLowerCase() === "checkbox") {
      output += element.hasAttribute("checked") ? "[x] " : "[ ] ";
      return;
    }
    const isBlock = BLOCK_TAGS.has(tag);
    if (tag === "td" || tag === "th") output += output && !output.endsWith("\n") ? "\t" : "";
    for (const child of Array.from(element.childNodes)) walk(child);
    if (tag === "li") {
      if (!output.endsWith("\n")) output += "\n";
    } else if (isBlock && tag !== "table" && tag !== "ul" && tag !== "ol") {
      if (!output.endsWith("\n")) output += "\n";
    }
  };
  for (const child of Array.from(root.childNodes)) walk(child);
  return output.replace(/\u00a0/g, " ").replace(/\n{3,}/g, "\n\n").trimEnd();
}

export function buildRichTextExportHtml(title: string, html: string): string {
  return wrapStandaloneHtml(
    title,
    `<article class="tbd-rich-content">${sanitizeRichTextHtml(html)}</article>`,
  );
}

import {
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { EditorContent, Extension, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextStyle from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import FontFamily from "@tiptap/extension-font-family";
import TextAlign from "@tiptap/extension-text-align";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  MoreHorizontal,
  Quote,
  Redo2,
  Search,
  Strikethrough,
  Table as TableIcon,
  Trash2,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import clsx from "clsx";
import { Button } from "../../components/ui/button";
import { FindReplaceBar, type FindReplaceApi } from "./FindReplaceBar";
import { sanitizeRichTextHtml } from "./rich-text.js";
import {
  compileSearchPattern,
  findTextMatches,
  replacementForMatch,
  type SearchOptions,
  type TextSegment,
} from "./search.js";

/** Custom TextStyle attribute so the Rich Text toolbar can set font sizes. */
const FontSize = Extension.create({
  name: "fontSize",
  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element: HTMLElement) => element.style.fontSize || null,
            renderHTML: (attributes: Record<string, unknown>) => {
              const fontSize = attributes.fontSize;
              if (!fontSize || typeof fontSize !== "string") return {};
              return { style: `font-size: ${fontSize}` };
            },
          },
        },
      },
    ];
  },
});

interface ToolbarButtonProps {
  label: string;
  title?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

function ToolbarButton({
  label,
  title,
  active = false,
  disabled = false,
  onClick,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={title ?? label}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={clsx(
        "inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-control border px-2 text-xs font-medium transition-colors",
        active
          ? "border-accent bg-elevated text-primary"
          : "border-transparent text-secondary hover:bg-elevated hover:text-primary",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        "disabled:cursor-not-allowed disabled:opacity-50",
      )}
    >
      {children}
    </button>
  );
}

function collectTextSegments(editor: Editor): TextSegment[] {
  const segments: TextSegment[] = [];
  editor.state.doc.descendants((node, pos) => {
    if (node.isText && node.text) segments.push({ from: pos, text: node.text });
  });
  return segments;
}

export interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  ariaLabel: string;
  fontSize?: number;
  findOpen: boolean;
  onFindOpen: () => void;
  onFindClose: () => void;
}

/**
 * Rich Text Notepad surface powered by Tiptap/ProseMirror. Formatting controls
 * keep the selection, toolbar is keyboard accessible, and HTML is sanitized.
 */
export function RichTextEditor({
  content,
  onChange,
  ariaLabel,
  fontSize = 14,
  findOpen,
  onFindOpen,
  onFindClose,
}: RichTextEditorProps) {
  const [, forceRender] = useReducer((value: number) => value + 1, 0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const lastEmittedRef = useRef<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [linkRowOpen, setLinkRowOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const editorRef = useRef<Editor | null>(null);
  const matchesRef = useRef<Array<{ from: number; to: number }>>([]);
  const matchIndexRef = useRef(-1);
  const searchStateRef = useRef<{
    query: string;
    options: SearchOptions;
  }>({ query: "", options: { regexp: false, caseSensitive: false } });

  const extensions = useMemo(
    () => [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        codeBlock: { HTMLAttributes: { class: "tbd-code-block" } },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        protocols: ["http", "https", "mailto"],
        HTMLAttributes: { rel: "noopener noreferrer nofollow", target: "_blank" },
      }),
      TextStyle,
      Color.configure({ types: ["textStyle"] }),
      FontSize,
      FontFamily.configure({ types: ["textStyle"] }),
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    [],
  );

  const editor = useEditor({
    extensions,
    content: sanitizeRichTextHtml(content),
    editorProps: {
      attributes: {
        class: "tiptap tbd-rich-editor focus:outline-none",
        role: "textbox",
        "aria-label": ariaLabel,
        "aria-multiline": "true",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor: current }) => {
      const html = current.getHTML();
      lastEmittedRef.current = html;
      onChangeRef.current(html);
    },
    onTransaction: () => {
      forceRender();
    },
  });
  editorRef.current = editor;

  // Apply external changes such as restoring a recovery snapshot.
  useEffect(() => {
    if (!editor) return;
    const next = sanitizeRichTextHtml(content);
    if (lastEmittedRef.current === content && editor.getHTML() === content) return;
    if (next !== editor.getHTML()) {
      editor.commands.setContent(next, false);
    }
  }, [content, editor]);

  const refreshMatches = (
    query: string,
    options: SearchOptions,
  ): { matchCount: number; error: string | null } => {
    const current = editorRef.current;
    if (!current) return { matchCount: 0, error: null };
    const compiled = compileSearchPattern(query, options);
    if (compiled.error || !compiled.pattern || !query) {
      matchesRef.current = [];
      matchIndexRef.current = -1;
      return { matchCount: 0, error: compiled.error };
    }
    matchesRef.current = findTextMatches(collectTextSegments(current), query, options);
    matchIndexRef.current = -1;
    return { matchCount: matchesRef.current.length, error: null };
  };

  const findApi = useMemo<FindReplaceApi>(
    () => ({
      configure(query, _replacement, options) {
        searchStateRef.current = { query, options };
        return refreshMatches(query, options);
      },
      findNext() {
        const current = editorRef.current;
        const matches = matchesRef.current;
        if (!current || matches.length === 0) return false;
        matchIndexRef.current = (matchIndexRef.current + 1) % matches.length;
        const match = matches[matchIndexRef.current]!;
        return current.chain().focus().setTextSelection({ from: match.from, to: match.to }).scrollIntoView().run();
      },
      findPrevious() {
        const current = editorRef.current;
        const matches = matchesRef.current;
        if (!current || matches.length === 0) return false;
        matchIndexRef.current =
          matchIndexRef.current <= 0 ? matches.length - 1 : matchIndexRef.current - 1;
        const match = matches[matchIndexRef.current]!;
        return current.chain().focus().setTextSelection({ from: match.from, to: match.to }).scrollIntoView().run();
      },
      replaceNext(replacement) {
        const current = editorRef.current;
        const matches = matchesRef.current;
        if (!current || matches.length === 0) return { replaced: false };
        const index = matchIndexRef.current >= 0 ? matchIndexRef.current : 0;
        const match = matches[Math.min(index, matches.length - 1)]!;
        const text = current.state.doc.textBetween(match.from, match.to, "");
        const { query, options } = searchStateRef.current;
        const nextText = replacementForMatch(text, query, replacement, options);
        const tr = current.state.tr.insertText(nextText, match.from, match.to);
        current.view.dispatch(tr);
        refreshMatches(query, options);
        return { replaced: true };
      },
      replaceAll(replacement) {
        const current = editorRef.current;
        if (!current) return { count: 0 };
        const { query, options } = searchStateRef.current;
        const compiled = compileSearchPattern(query, options);
        if (compiled.error) return { count: 0, error: compiled.error };
        if (!compiled.pattern || !query) return { count: 0 };
        const matches = findTextMatches(collectTextSegments(current), query, options);
        if (matches.length === 0) return { count: 0 };
        const tr = current.state.tr;
        for (let index = matches.length - 1; index >= 0; index -= 1) {
          const match = matches[index]!;
          const text = current.state.doc.textBetween(match.from, match.to, "");
          tr.insertText(replacementForMatch(text, query, replacement, options), match.from, match.to);
        }
        current.view.dispatch(tr);
        refreshMatches(query, options);
        return { count: matches.length };
      },
    }),
    [],
  );

  if (!editor) {
    return (
      <div className="p-4 text-sm text-secondary" role="status">
        Memuat editor Rich Text…
      </div>
    );
  }

  const applyLink = () => {
    const raw = linkValue.trim();
    if (!raw) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkRowOpen(false);
      setLinkError(null);
      return;
    }
    const href = /^(https?:\/\/|mailto:)/i.test(raw) ? raw : `https://${raw}`;
    try {
      const parsed = new URL(href);
      if (!["http:", "https:", "mailto:"].includes(parsed.protocol)) {
        setLinkError("Hanya tautan http, https, atau mailto yang didukung.");
        return;
      }
    } catch {
      setLinkError("URL tautan tidak valid.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    setLinkRowOpen(false);
    setLinkError(null);
  };

  const openLinkEditor = () => {
    const existing = editor.getAttributes("link").href;
    setLinkValue(typeof existing === "string" ? existing : "");
    setLinkError(null);
    setLinkRowOpen(true);
  };

  const headingValue = editor.isActive("heading")
    ? String(editor.getAttributes("heading").level ?? "1")
    : "p";
  const currentFontSize =
    (editor.getAttributes("textStyle").fontSize as string | undefined) ?? "";
  const currentFontFamily =
    (editor.getAttributes("textStyle").fontFamily as string | undefined) ?? "";

  const secondaryControls = (
    <>
      <label className="sr-only" htmlFor="rt-font-family">
        Font
      </label>
      <select
        id="rt-font-family"
        aria-label="Font"
        value={currentFontFamily}
        onChange={(event) => {
          const value = event.target.value;
          if (!value) editor.chain().focus().unsetFontFamily().run();
          else editor.chain().focus().setFontFamily(value).run();
        }}
        className="min-h-10 rounded-control border border-line bg-surface px-2 text-xs text-primary"
      >
        <option value="">Font default</option>
        <option value="Inter">Inter</option>
        <option value="Georgia">Georgia</option>
        <option value="Courier New">Courier New</option>
        <option value="Arial">Arial</option>
      </select>
      <label className="sr-only" htmlFor="rt-font-size">
        Ukuran font
      </label>
      <select
        id="rt-font-size"
        aria-label="Ukuran font"
        value={currentFontSize}
        onChange={(event) => {
          const value = event.target.value;
          editor
            .chain()
            .focus()
            .setMark("textStyle", { fontSize: value || null })
            .run();
        }}
        className="min-h-10 rounded-control border border-line bg-surface px-2 text-xs text-primary"
      >
        <option value="">Ukuran default</option>
        <option value="12px">12</option>
        <option value="14px">14</option>
        <option value="16px">16</option>
        <option value="18px">18</option>
        <option value="24px">24</option>
        <option value="32px">32</option>
      </select>
      <label className="inline-flex items-center gap-1 text-xs text-secondary" title="Warna teks">
        <input
          type="color"
          aria-label="Warna teks"
          defaultValue="#2563eb"
          onChange={(event) => editor.chain().focus().setColor(event.target.value).run()}
          className="h-8 w-8 cursor-pointer rounded border border-line bg-surface p-0.5"
        />
        Warna
      </label>
      <label className="inline-flex items-center gap-1 text-xs text-secondary" title="Warna sorotan">
        <input
          type="color"
          aria-label="Warna sorotan"
          defaultValue="#fde68a"
          onChange={(event) =>
            editor.chain().focus().toggleHighlight({ color: event.target.value }).run()
          }
          className="h-8 w-8 cursor-pointer rounded border border-line bg-surface p-0.5"
        />
        Sorot
      </label>
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => editor.chain().focus().unsetColor().unsetHighlight().run()}
        className="min-h-10 rounded-control px-2 text-xs text-secondary hover:bg-elevated hover:text-primary"
      >
        Reset warna
      </button>
      <span className="mx-1 hidden h-6 w-px bg-line sm:inline-block" aria-hidden="true" />
      <ToolbarButton
        label="Rata kiri"
        active={editor.isActive({ textAlign: "left" })}
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
      >
        <AlignLeft aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Rata tengah"
        active={editor.isActive({ textAlign: "center" })}
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
      >
        <AlignCenter aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Rata kanan"
        active={editor.isActive({ textAlign: "right" })}
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
      >
        <AlignRight aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Rata kiri-kanan"
        active={editor.isActive({ textAlign: "justify" })}
        onClick={() => editor.chain().focus().setTextAlign("justify").run()}
      >
        <AlignJustify aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Kutipan"
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Garis pemisah"
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <Minus aria-hidden="true" className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label={editor.isActive("codeBlock") ? "Keluar blok kode" : "Blok kode"}
        active={editor.isActive("codeBlock")}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        {"</>"}
      </ToolbarButton>
      <ToolbarButton label={linkRowOpen ? "Tutup editor tautan" : "Tautan"} onClick={openLinkEditor}>
        <Link2 aria-hidden="true" className="h-4 w-4" />
        <span className="hidden lg:inline">Tautan</span>
      </ToolbarButton>
      <span className="mx-1 hidden h-6 w-px bg-line sm:inline-block" aria-hidden="true" />
      <ToolbarButton
        label="Sisipkan tabel 3x3"
        onClick={() =>
          editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        }
      >
        <TableIcon aria-hidden="true" className="h-4 w-4" />
        <span className="hidden lg:inline">Tabel</span>
      </ToolbarButton>
      {editor.isActive("table") ? (
        <>
          <ToolbarButton
            label="Tambah baris tabel"
            onClick={() => editor.chain().focus().addRowAfter().run()}
          >
            +Baris
          </ToolbarButton>
          <ToolbarButton
            label="Tambah kolom tabel"
            onClick={() => editor.chain().focus().addColumnAfter().run()}
          >
            +Kolom
          </ToolbarButton>
          <ToolbarButton
            label="Hapus baris tabel"
            onClick={() => editor.chain().focus().deleteRow().run()}
          >
            −Baris
          </ToolbarButton>
          <ToolbarButton
            label="Hapus kolom tabel"
            onClick={() => editor.chain().focus().deleteColumn().run()}
          >
            −Kolom
          </ToolbarButton>
          <ToolbarButton
            label="Hapus tabel"
            onClick={() => editor.chain().focus().deleteTable().run()}
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </ToolbarButton>
        </>
      ) : null}
    </>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        role="toolbar"
        aria-label="Toolbar Rich Text"
        className="flex flex-wrap items-center gap-1 border-b border-line bg-surface px-2 py-2 sm:px-3"
      >
        <ToolbarButton
          label="Urungkan"
          title="Urungkan (Ctrl+Z)"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 aria-hidden="true" className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Ulangi"
          title="Ulangi (Ctrl+Shift+Z)"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 aria-hidden="true" className="h-4 w-4" />
        </ToolbarButton>

        <label className="sr-only" htmlFor="rt-paragraph-style">
          Gaya paragraf
        </label>
        <select
          id="rt-paragraph-style"
          aria-label="Gaya paragraf"
          value={headingValue}
          onChange={(event) => {
            const value = event.target.value;
            if (value === "p") editor.chain().focus().setParagraph().run();
            else
              editor
                .chain()
                .focus()
                .toggleHeading({ level: Number(value) as 1 | 2 | 3 | 4 | 5 | 6 })
                .run();
          }}
          className="min-h-10 rounded-control border border-line bg-surface px-2 text-xs text-primary"
        >
          <option value="p">Paragraf</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
          <option value="4">Heading 4</option>
          <option value="5">Heading 5</option>
          <option value="6">Heading 6</option>
        </select>

        <ToolbarButton
          label="Tebal"
          title="Tebal (Ctrl+B)"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold aria-hidden="true" className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Miring"
          title="Miring (Ctrl+I)"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic aria-hidden="true" className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Garis bawah"
          title="Garis bawah (Ctrl+U)"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon aria-hidden="true" className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Coret"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough aria-hidden="true" className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Daftar butir"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List aria-hidden="true" className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Daftar bernomor"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered aria-hidden="true" className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Daftar tugas"
          active={editor.isActive("taskList")}
          onClick={() => editor.chain().focus().toggleTaskList().run()}
        >
          <ListChecks aria-hidden="true" className="h-4 w-4" />
        </ToolbarButton>

        <div className="hidden flex-wrap items-center gap-1 md:flex">{secondaryControls}</div>

        <div className="ml-auto flex items-center gap-1">
          <ToolbarButton
            label="Cari / ganti di Rich Text"
            title="Cari / ganti (Ctrl+F)"
            active={findOpen}
            onClick={onFindOpen}
          >
            <Search aria-hidden="true" className="h-4 w-4" />
            <span className="hidden sm:inline">Cari</span>
          </ToolbarButton>
          <ToolbarButton
            label={moreOpen ? "Sembunyikan kontrol lainnya" : "Kontrol format lainnya"}
            title="Kontrol format lainnya"
            active={moreOpen}
            onClick={() => setMoreOpen((value) => !value)}
          >
            <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
          </ToolbarButton>
        </div>
      </div>

      {moreOpen ? (
        <div
          role="group"
          aria-label="Kontrol format lainnya"
          className="flex flex-wrap items-center gap-1 border-b border-line bg-app px-2 py-2 md:hidden"
        >
          {secondaryControls}
        </div>
      ) : null}

      {linkRowOpen ? (
        <div className="flex flex-wrap items-end gap-2 border-b border-line bg-app px-3 py-2">
          <div className="min-w-[12rem] flex-1 space-y-1">
            <label htmlFor="rt-link-url" className="block text-xs font-medium text-primary">
              URL tautan
            </label>
            <input
              id="rt-link-url"
              type="url"
              value={linkValue}
              onChange={(event) => setLinkValue(event.target.value)}
              placeholder="https://contoh.com"
              className="min-h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            {linkError ? (
              <p role="alert" className="text-xs text-danger">
                {linkError}
              </p>
            ) : null}
          </div>
          <Button size="sm" onClick={applyLink}>
            Terapkan tautan
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              setLinkRowOpen(false);
            }}
          >
            Hapus tautan
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setLinkRowOpen(false)}>
            Batal
          </Button>
        </div>
      ) : null}

      <div
        className="min-h-0 flex-1 overflow-auto bg-surface"
        style={{ "--editor-font-size": `${fontSize}px` } as CSSProperties}
      >
        <EditorContent editor={editor} />
      </div>

      <FindReplaceBar open={findOpen} onClose={onFindClose} api={findApi} />
    </div>
  );
}

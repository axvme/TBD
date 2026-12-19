import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type CSSProperties,
} from "react";
import {
  Annotation,
  Compartment,
  EditorSelection,
  EditorState,
  Transaction,
  type Extension,
} from "@codemirror/state";
import {
  EditorView,
  crosshairCursor,
  drawSelection,
  dropCursor,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  rectangularSelection,
} from "@codemirror/view";
import {
  addCursorAbove,
  addCursorBelow,
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  redo,
  undo,
} from "@codemirror/commands";
import {
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from "@codemirror/language";
import {
  closeBrackets,
  closeBracketsKeymap,
} from "@codemirror/autocomplete";
import {
  SearchQuery,
  findNext,
  findPrevious,
  replaceAll,
  replaceNext,
  search,
  setSearchQuery,
} from "@codemirror/search";
import { classHighlighter } from "@lezer/highlight";
import { loadLanguageExtension, shouldHighlightDocument } from "./languages.js";
import {
  compileSearchPattern,
  countMatches,
  type SearchOptions,
} from "./search.js";
import { applyLineEnding, toLf } from "./text-stats.js";

/** Marks programmatic value syncs so they do not loop back as user edits. */
const ExternalValueSync = Annotation.define<boolean>();

export interface CursorStatus {
  line: number;
  column: number;
  selectionLength: number;
  selectionCount: number;
}

export interface SearchConfigResult {
  matchCount: number;
  error: string | null;
}

export interface CodeMirrorHandle {
  focus(): void;
  insertText(text: string): void;
  undo(): void;
  redo(): void;
  goToLine(line: number): boolean;
  setSearch(query: string, replacement: string, options: SearchOptions): SearchConfigResult;
  findNext(): boolean;
  findPrevious(): boolean;
  replaceNext(replacement: string): boolean;
  replaceAll(replacement: string): { count: number; error: string | null };
  getCursorStatus(): CursorStatus;
}

export interface CodeMirrorEditorProps {
  value: string;
  onChange: (value: string) => void;
  languageId: string;
  ariaLabel: string;
  fontSize?: number;
  wordWrap?: boolean;
  showLineNumbers?: boolean;
  tabSize?: number;
  readOnly?: boolean;
  onCursorChange?: (status: CursorStatus) => void;
  className?: string;
  style?: CSSProperties;
}

const editorTheme = EditorView.theme({
  "&": {
    backgroundColor: "var(--color-surface)",
    color: "var(--color-text-primary)",
    height: "100%",
    fontSize: "var(--editor-font-size, 14px)",
  },
  ".cm-scroller": {
    fontFamily:
      "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    lineHeight: "1.55",
    overflow: "auto",
  },
  ".cm-content": {
    caretColor: "var(--color-text-primary)",
    padding: "10px 0",
    minHeight: "220px",
  },
  ".cm-gutters": {
    backgroundColor: "var(--color-app)",
    color: "var(--color-text-secondary)",
    border: "none",
    borderRight: "1px solid var(--color-border)",
  },
  ".cm-activeLine": { backgroundColor: "var(--color-surface-elevated)" },
  ".cm-activeLineGutter": {
    backgroundColor: "var(--color-surface-elevated)",
    color: "var(--color-text-primary)",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--color-text-primary)" },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, .cm-content ::selection":
    {
      backgroundColor: "var(--color-selection)",
    },
  ".cm-searchMatch": {
    backgroundColor: "var(--color-find-match)",
    outline: "1px solid var(--color-warning)",
  },
  ".cm-searchMatch.cm-searchMatch-selected": {
    backgroundColor: "var(--color-find-match-active)",
  },
  ".cm-matchingBracket": {
    backgroundColor: "var(--color-bracket-match)",
    outline: "1px solid var(--color-accent)",
  },
  ".cm-foldGutter": { color: "var(--color-text-secondary)" },
  ".cm-panels": {
    backgroundColor: "var(--color-app)",
    color: "var(--color-text-primary)",
  },
});

function emptySearchPanel() {
  const dom = document.createElement("div");
  dom.hidden = true;
  dom.setAttribute("aria-hidden", "true");
  return { dom, top: true };
}

function editorSettingsExtension(
  wordWrap: boolean,
  showLineNumbers: boolean,
  tabSize: number,
): Extension {
  return [
    EditorState.tabSize.of(tabSize),
    indentUnit.of(" ".repeat(tabSize)),
    wordWrap ? EditorView.lineWrapping : [],
    showLineNumbers ? [lineNumbers(), highlightActiveLineGutter()] : [],
  ];
}

function builtInExtensions(onAriaLabel: string): Extension[] {
  return [
    highlightSpecialChars(),
    history(),
    drawSelection(),
    dropCursor(),
    EditorState.allowMultipleSelections.of(true),
    indentOnInput(),
    syntaxHighlighting(classHighlighter),
    bracketMatching(),
    closeBrackets(),
    highlightActiveLine(),
    rectangularSelection(),
    crosshairCursor(),
    foldGutter(),
    search({ createPanel: emptySearchPanel }),
    EditorView.contentAttributes.of({
      "aria-label": onAriaLabel,
      "aria-multiline": "true",
      spellcheck: "false",
      autocapitalize: "off",
    }),
  ];
}

function cursorStatusFor(state: EditorState): CursorStatus {
  const main = state.selection.main;
  const line = state.doc.lineAt(main.head);
  return {
    line: line.number,
    column: main.head - line.from + 1,
    selectionLength: Math.abs(main.to - main.from),
    selectionCount: state.selection.ranges.length,
  };
}

/**
 * CodeMirror 6 wrapper used by Notepad (Markdown/Plain Text) and Code Editor.
 * Syntax highlighting loads on demand; very large documents skip heavy parsers.
 */
export const CodeMirrorEditor = forwardRef<CodeMirrorHandle, CodeMirrorEditorProps>(
  function CodeMirrorEditor(
    {
      value,
      onChange,
      languageId,
      ariaLabel,
      fontSize = 14,
      wordWrap = true,
      showLineNumbers = true,
      tabSize = 2,
      readOnly = false,
      onCursorChange,
      className,
      style,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const viewRef = useRef<EditorView | null>(null);
    const onChangeRef = useRef(onChange);
    const onCursorRef = useRef(onCursorChange);
    const lastEmittedRef = useRef(value);
    const valueRef = useRef(value);
    valueRef.current = value;
    const normalizedValue = useMemo(
      () => (value.includes("\r") ? toLf(value) : value),
      [value],
    );
    const languageCompartment = useRef(new Compartment());
    const settingsCompartment = useRef(new Compartment());
    const languageExtensionRef = useRef<Extension>([]);
    const searchConfigRef = useRef<{ query: string; replacement: string; options: SearchOptions }>({
      query: "",
      replacement: "",
      options: { regexp: false, caseSensitive: false },
    });

    onChangeRef.current = onChange;
    onCursorRef.current = onCursorChange;

    // Create the editor once; document switches remount via React key.
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return undefined;
      const state = EditorState.create({
        doc: normalizedValue,
        extensions: [
          builtInExtensions(ariaLabel),
          editorTheme,
          settingsCompartment.current.of(
            editorSettingsExtension(wordWrap, showLineNumbers, tabSize),
          ),
          EditorState.readOnly.of(readOnly),
          languageCompartment.current.of(languageExtensionRef.current),
          keymap.of([
            indentWithTab,
            { key: "Alt-ArrowDown", run: addCursorBelow },
            { key: "Alt-ArrowUp", run: addCursorAbove },
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            ...foldKeymap,
          ]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              const externalSync = update.transactions.some((tr) =>
                tr.annotation(ExternalValueSync),
              );
              if (!externalSync) {
                // CodeMirror normalises to LF internally; restore the document's
                // own line-ending style before handing content back to storage.
                const next = applyLineEnding(update.state.doc.toString(), valueRef.current);
                lastEmittedRef.current = next;
                onChangeRef.current(next);
              }
            }
            if (update.docChanged || update.selectionSet || update.focusChanged) {
              onCursorRef.current?.(cursorStatusFor(update.state));
            }
          }),
        ],
      });
      const view = new EditorView({ state, parent: container });
      viewRef.current = view;
      onCursorRef.current?.(cursorStatusFor(view.state));

      return () => {
        view.destroy();
        viewRef.current = null;
      };
      // Editor identity is tied to mount; value/language updates are handled below.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Apply external value changes (recovery restore, programmatic replacement).
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const current = view.state.doc.toString();
      if (normalizedValue === current) return;
      view.dispatch({
        changes: { from: 0, to: current.length, insert: normalizedValue },
        annotations: [Transaction.addToHistory.of(false), ExternalValueSync.of(true)],
      });
    }, [normalizedValue]);

    // Reconfigure wrapping / line numbers / tab size when settings change.
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: settingsCompartment.current.reconfigure(
          editorSettingsExtension(wordWrap, showLineNumbers, tabSize),
        ),
      });
    }, [tabSize, wordWrap, showLineNumbers]);

    // Load syntax highlighting on demand; skip heavy parsers for huge documents.
    const highlightAllowed = shouldHighlightDocument(value);
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return undefined;
      let cancelled = false;
      const apply = (extension: Extension) => {
        if (cancelled || viewRef.current !== view) return;
        languageExtensionRef.current = extension;
        view.dispatch({
          effects: languageCompartment.current.reconfigure(extension),
        });
      };
      if (!highlightAllowed || languageId === "plaintext") {
        apply([]);
        return () => {
          cancelled = true;
        };
      }
      apply([]);
      void loadLanguageExtension(languageId).then(apply);
      return () => {
        cancelled = true;
      };
    }, [languageId, highlightAllowed]);

    useImperativeHandle(
      ref,
      () => ({
        focus() {
          viewRef.current?.focus();
        },
        insertText(text: string) {
          const view = viewRef.current;
          if (!view) return;
          view.dispatch(view.state.replaceSelection(text));
          view.focus();
        },
        undo() {
          const view = viewRef.current;
          if (view) undo(view);
          view?.focus();
        },
        redo() {
          const view = viewRef.current;
          if (view) redo(view);
          view?.focus();
        },
        goToLine(line: number) {
          const view = viewRef.current;
          if (!view) return false;
          const lineCount = view.state.doc.lines;
          if (!Number.isFinite(line) || line < 1 || line > lineCount) return false;
          const target = view.state.doc.line(Math.trunc(line));
          view.dispatch({
            selection: EditorSelection.cursor(target.from),
            effects: EditorView.scrollIntoView(target.from, { y: "center" }),
          });
          view.focus();
          return true;
        },
        setSearch(query: string, replacement: string, options: SearchOptions): SearchConfigResult {
          const view = viewRef.current;
          searchConfigRef.current = { query, replacement, options };
          const { pattern, error } = compileSearchPattern(query, options);
          if (!view) return { matchCount: 0, error };
          const searchQuery = new SearchQuery({
            search: query,
            replace: replacement,
            regexp: options.regexp,
            caseSensitive: options.caseSensitive,
          });
          view.dispatch({ effects: setSearchQuery.of(searchQuery) });
          if (!pattern || error) return { matchCount: 0, error };
          return {
            matchCount: countMatches(view.state.doc.toString(), query, options),
            error: null,
          };
        },
        findNext() {
          const view = viewRef.current;
          if (!view) return false;
          const result = findNext(view);
          view.focus();
          return result;
        },
        findPrevious() {
          const view = viewRef.current;
          if (!view) return false;
          const result = findPrevious(view);
          view.focus();
          return result;
        },
        replaceNext(replacement: string) {
          const view = viewRef.current;
          if (!view) return false;
          const config = searchConfigRef.current;
          const searchQuery = new SearchQuery({
            search: config.query,
            replace: replacement,
            regexp: config.options.regexp,
            caseSensitive: config.options.caseSensitive,
          });
          view.dispatch({ effects: setSearchQuery.of(searchQuery) });
          const changed = replaceNext(view);
          view.focus();
          return changed;
        },
        replaceAll(replacement: string) {
          const view = viewRef.current;
          if (!view) return { count: 0, error: "Editor belum siap." };
          const config = searchConfigRef.current;
          const { pattern, error } = compileSearchPattern(config.query, config.options);
          if (error || !pattern) return { count: 0, error };
          const count = countMatches(view.state.doc.toString(), config.query, config.options);
          const searchQuery = new SearchQuery({
            search: config.query,
            replace: replacement,
            regexp: config.options.regexp,
            caseSensitive: config.options.caseSensitive,
          });
          view.dispatch({ effects: setSearchQuery.of(searchQuery) });
          replaceAll(view);
          view.focus();
          return { count, error: null };
        },
        getCursorStatus() {
          const view = viewRef.current;
          if (!view) return { line: 1, column: 1, selectionLength: 0, selectionCount: 1 };
          return cursorStatusFor(view.state);
        },
      }),
      [],
    );

    return (
      <div
        ref={containerRef}
        className={className ? `h-full min-h-[240px] ${className}` : "h-full min-h-[240px]"}
        data-testid="codemirror-editor"
        data-language={languageId}
        style={
          {
            ...style,
            "--editor-font-size": `${fontSize}px`,
          } as CSSProperties
        }
      />
    );
  },
);

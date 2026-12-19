import { useRef, type KeyboardEvent } from "react";
import clsx from "clsx";
import { Plus, X } from "lucide-react";
import type { WorkspaceDocument } from "@tbd/contracts";
import { Button } from "../../components/ui/button";

export interface DocumentTabsProps {
  tabs: WorkspaceDocument[];
  activeId: string | null;
  activeDirty: boolean;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onNew: () => void;
  newLabel: string;
}

export function DocumentTabs({
  tabs,
  activeId,
  activeDirty,
  onSelect,
  onClose,
  onNew,
  newLabel,
}: DocumentTabsProps) {
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  if (tabs.length === 0) return null;

  const focusTab = (index: number) => {
    const target = tabs[(index + tabs.length) % tabs.length];
    if (!target) return;
    onSelect(target.id);
    requestAnimationFrame(() => tabRefs.current.get(target.id)?.focus());
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusTab(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusTab(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusTab(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusTab(tabs.length - 1);
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Tab dokumen"
      className="flex min-h-11 items-center gap-0.5 overflow-x-auto border-b border-line bg-app px-1.5"
    >
      {tabs.map((tab, index) => {
        const selected = tab.id === activeId;
        const dirty = selected && activeDirty;
        return (
          <div key={tab.id} role="presentation" className="flex shrink-0 items-center">
            <button
              ref={(node) => {
                if (node) tabRefs.current.set(tab.id, node);
                else tabRefs.current.delete(tab.id);
              }}
              id={`doc-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="editor-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={clsx(
                "flex min-h-10 max-w-[13rem] items-center gap-1.5 rounded-t-control px-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                selected
                  ? "border-b-2 border-accent bg-surface font-medium text-primary"
                  : "text-secondary hover:text-primary",
              )}
            >
              <span className="truncate">{tab.title}</span>
              {dirty ? (
                <span
                  data-testid="tab-dirty-indicator"
                  aria-label="Perubahan belum tersimpan"
                  title="Perubahan belum tersimpan"
                  className="h-2 w-2 shrink-0 rounded-full bg-warning"
                />
              ) : null}
            </button>
            <button
              type="button"
              aria-label={`Tutup tab ${tab.title}`}
              title="Tutup tab"
              onClick={() => onClose(tab.id)}
              className="inline-flex h-8 w-7 shrink-0 items-center justify-center rounded-control text-secondary hover:bg-elevated hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
      <Button
        variant="ghost"
        size="icon"
        aria-label={newLabel}
        title={newLabel}
        className="ml-1 h-9 w-9 shrink-0"
        onClick={onNew}
      >
        <Plus aria-hidden="true" className="h-4 w-4" />
      </Button>
    </div>
  );
}

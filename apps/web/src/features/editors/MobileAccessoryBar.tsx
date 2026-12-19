import type { ReactNode } from "react";

export interface AccessoryAction {
  label: string;
  title: string;
  onAction: () => void;
  children: ReactNode;
}

export interface MobileAccessoryBarProps {
  actions: AccessoryAction[];
}

/**
 * Mobile keyboard accessory bar. Buttons keep editor focus while inserting
 * common Markdown/code tokens at the current selection.
 */
export function MobileAccessoryBar({ actions }: MobileAccessoryBarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Bantuan keyboard editor"
      className="flex items-center gap-1 overflow-x-auto border-t border-line bg-app px-2 py-1.5 md:hidden"
    >
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          aria-label={action.label}
          title={action.title}
          onMouseDown={(event) => event.preventDefault()}
          onClick={action.onAction}
          className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-control border border-line bg-surface px-2.5 text-xs font-medium text-primary hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {action.children}
        </button>
      ))}
    </div>
  );
}

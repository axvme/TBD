import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import clsx from "clsx";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export interface DialogContentProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  onCloseAutoFocus?: (event: Event) => void;
}

/**
 * Accessible modal built on Radix Dialog. On narrow screens it becomes a
 * full-screen sheet with focus trapped, Escape to close, and a labelled close button.
 */
export function DialogContent({
  title,
  description,
  children,
  className,
  onCloseAutoFocus,
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/60" />
      <DialogPrimitive.Content
        onCloseAutoFocus={onCloseAutoFocus}
        className={clsx(
          "fixed inset-0 z-50 flex h-full w-full flex-col overflow-y-auto bg-elevated p-5 text-primary shadow-overlay outline-none",
          "sm:inset-auto sm:left-1/2 sm:top-1/2 sm:h-auto sm:max-h-[85vh] sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-panel sm:border sm:border-line",
          className,
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <DialogPrimitive.Title className="text-lg font-semibold text-primary">
              {title}
            </DialogPrimitive.Title>
            {description ? (
              <DialogPrimitive.Description className="text-sm text-secondary">
                {description}
              </DialogPrimitive.Description>
            ) : null}
          </div>
          <DialogPrimitive.Close asChild>
            <button
              type="button"
              aria-label="Tutup dialog"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-secondary hover:bg-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </DialogPrimitive.Close>
        </div>
        <div className="min-w-0">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

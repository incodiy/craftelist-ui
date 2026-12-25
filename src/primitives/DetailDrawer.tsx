"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
  children: ReactNode;
}

/**
 * Accessible slide-over detail drawer used across tables to inspect full record details
 * and relational lineage without navigating away from list context.
 */
export function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  badge,
  footer,
  maxWidthClass = "max-w-2xl",
  children,
}: DetailDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Tutup panel detail"
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 flex h-full w-full ${maxWidthClass} flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-[0_24px_64px_rgba(0,0,0,0.45)]`}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-elevated)]/60 px-5 py-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-base font-bold text-[var(--text)]">{title}</h2>
              {badge ? <div className="shrink-0">{badge}</div> : null}
            </div>
            {subtitle ? <p className="text-xs text-[var(--text-muted)]">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition hover:border-[var(--primary)]/50 hover:bg-[var(--surface-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {footer ? (
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] bg-[var(--surface-elevated)]/60 px-5 py-3.5">
            {footer}
          </footer>
        ) : null}
      </aside>
    </div>
  );
}

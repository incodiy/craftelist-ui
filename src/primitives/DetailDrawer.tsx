"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
  variant?: "modal" | "drawer";
  children: ReactNode;
}

/**
 * Accessible detail overlay portaled into `document.body` so it always centers
 * against the true viewport and blurs the entire page (including sidebar/header).
 * Defaults to a centered modal popup (`variant="modal"`); also supports slide-over drawer.
 */
export function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  badge,
  footer,
  maxWidthClass = "max-w-3xl",
  variant = "modal",
  children,
}: DetailDrawerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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

  if (!open || !mounted) return null;

  const isDrawer = variant === "drawer";

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] flex ${
        isDrawer ? "justify-end" : "items-center justify-center p-4 sm:p-6"
      }`}
    >
      <div
        aria-hidden="true"
        data-modal-backdrop=""
        onClick={onClose}
        style={{
          backdropFilter: "blur(12px) saturate(120%)",
          WebkitBackdropFilter: "blur(12px) saturate(120%)",
        }}
        className="fixed inset-0 cursor-pointer bg-black/45 transition-opacity"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 flex w-full ${maxWidthClass} flex-col border border-[var(--border)] bg-[var(--surface)] shadow-[0_28px_72px_rgba(0,0,0,0.55)] ${
          isDrawer
            ? "h-full border-y-0 border-r-0"
            : "craft-modal-enter max-h-[88vh] overflow-hidden rounded-2xl"
        }`}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-elevated)]/70 px-5 py-4">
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
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition hover:border-[var(--primary)]/50 hover:bg-[var(--surface-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {footer ? (
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] bg-[var(--surface-elevated)]/70 px-5 py-3.5">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

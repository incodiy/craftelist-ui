"use client";

import { ChevronDown, ChevronUp, Info } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

export interface ContextualGuideItem {
  term: string;
  description: string;
}

export interface ContextualGuideBannerProps {
  storageKey: string;
  title: string;
  summary: string;
  items?: ContextualGuideItem[];
  defaultOpen?: boolean;
  compact?: boolean;
  extra?: ReactNode;
}

/**
 * Collapsible plain-language guide banner explaining business concepts, goals,
 * and how to read numbers on operational screens. Persists collapsed state locally.
 */
export function ContextualGuideBanner({
  storageKey,
  title,
  summary,
  items = [],
  defaultOpen = true,
  compact = false,
  extra,
}: ContextualGuideBannerProps) {
  const fullKey = `craftelist:guide:${storageKey}`;
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(fullKey);
      if (saved === "0") setOpen(false);
      if (saved === "1") setOpen(true);
    } catch {
      // Ignore storage restrictions
    }
  }, [fullKey]);

  function toggle() {
    setOpen((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(fullKey, next ? "1" : "0");
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }

  return (
    <div className="rounded-2xl border border-[var(--primary)]/25 bg-[var(--primary)]/6 px-4 py-3">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)]/15 text-[var(--primary)]">
            <Info className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="truncate text-sm font-bold text-[var(--text)]">{title}</span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--primary)]">
          {open ? "Sembunyikan" : "Lihat Panduan"}
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {open ? (
        <div className="mt-3 space-y-2.5 border-t border-[var(--border)]/60 pt-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <p className="text-[var(--text)]/90">{summary}</p>
          {items.length > 0 ? (
            <div className={compact ? "space-y-2" : "grid gap-2 md:grid-cols-2 lg:grid-cols-3"}>
              {items.map((it) => (
                <div
                  key={it.term}
                  className="rounded-xl border border-[var(--border)]/70 bg-[var(--surface)]/75 px-3 py-2"
                >
                  <p className="font-semibold text-[var(--text)]">{it.term}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-muted)]">{it.description}</p>
                </div>
              ))}
            </div>
          ) : null}
          {extra ? <div>{extra}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

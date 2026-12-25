"use client";

import { ChevronDown, ChevronUp, Info } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { InfoTooltip } from "./InfoTooltip";

export interface ContextualGuideItem {
  term: string;
  description: string;
}

/**
 * Optional context provided by split layouts (e.g., InventoryTabLayout) to
 * automatically expand/collapse guides based on actual sibling content height.
 * `null` means no automatic layout signal is active (falls back to defaultOpen/localStorage).
 */
export const GuideAutoCollapseContext = createContext<boolean | null>(null);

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
 * and how to read numbers on operational screens. Shows full title & summary in
 * a portal tooltip when hovered, and obeys parent auto-collapse height signals
 * until the user toggles it manually.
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
  const ctxAutoOpen = useContext(GuideAutoCollapseContext);
  const [manualOpen, setManualOpen] = useState<boolean | null>(null);
  const [storedOpen, setStoredOpen] = useState<boolean>(defaultOpen);

  useEffect(() => {
    setManualOpen(null);
    if (ctxAutoOpen !== null) return;
    try {
      const saved = window.localStorage.getItem(fullKey);
      if (saved === "0") setStoredOpen(false);
      else if (saved === "1") setStoredOpen(true);
      else setStoredOpen(defaultOpen);
    } catch {
      setStoredOpen(defaultOpen);
    }
  }, [fullKey, ctxAutoOpen, defaultOpen]);

  const open =
    manualOpen !== null ? manualOpen : ctxAutoOpen !== null ? ctxAutoOpen : storedOpen;

  function toggle() {
    const next = !open;
    setManualOpen(next);
    if (ctxAutoOpen === null) {
      setStoredOpen(next);
      try {
        window.localStorage.setItem(fullKey, next ? "1" : "0");
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  return (
    <div
      data-guide-banner=""
      className={`rounded-2xl border border-[var(--primary)]/25 bg-[var(--primary)]/6 ${
        compact ? "px-3.5 py-2.5" : "px-4 py-3"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span
            className={`inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--primary)]/15 text-[var(--primary)] ${
              compact ? "h-6 w-6" : "h-7 w-7"
            }`}
          >
            <Info className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <InfoTooltip align="left" title={title} content={summary} widthClass="w-80">
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  toggle();
                }}
                className={`block max-w-full cursor-pointer truncate font-bold text-[var(--text)] ${
                  compact ? "text-[13px]" : "text-sm"
                }`}
              >
                {title}
              </span>
            </InfoTooltip>
          </div>
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label={open ? `Sembunyikan ${title}` : `Tampilkan ${title}`}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-1.5 py-1 text-xs font-semibold text-[var(--primary)] transition hover:bg-[var(--primary)]/10 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40"
        >
          {compact ? (open ? "Tutup" : "Lihat") : open ? "Sembunyikan" : "Lihat Panduan"}
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {open ? (
        <div
          data-guide-body=""
          className="mt-2.5 space-y-2.5 border-t border-[var(--border)]/60 pt-2.5 text-xs leading-relaxed text-[var(--text-muted)]"
        >
          <p className="text-[var(--text)]/90">{summary}</p>
          {items.length > 0 ? (
            <div
              className={
                compact || ctxAutoOpen !== null
                  ? "space-y-2"
                  : "grid gap-2 md:grid-cols-2 lg:grid-cols-3"
              }
            >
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

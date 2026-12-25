"use client";

import { HelpCircle } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export interface InfoTooltipProps {
  title?: string;
  content: ReactNode;
  children?: ReactNode;
  align?: "left" | "right" | "center";
  widthClass?: string;
}

/**
 * Accessible hover/focus/tap popover tooltip to clarify business definitions,
 * units, and calculation formulas inline without cluttering table layouts.
 */
export function InfoTooltip({
  title,
  content,
  children,
  align = "center",
  widthClass = "w-72",
}: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const posClass =
    align === "right"
      ? "right-0"
      : align === "left"
        ? "left-0"
        : "left-1/2 -translate-x-1/2";

  return (
    <span
      ref={wrapRef}
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={title ? `Penjelasan: ${title}` : "Lihat penjelasan"}
        aria-expanded={open}
        className="inline-flex cursor-help items-center gap-1 rounded-md text-left focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50"
      >
        {children ?? (
          <HelpCircle
            className="h-3.5 w-3.5 text-[var(--text-muted)] transition hover:text-[var(--primary)]"
            aria-hidden="true"
          />
        )}
      </button>

      {open ? (
        <span
          role="tooltip"
          onClick={(e) => e.stopPropagation()}
          className={`pointer-events-auto absolute bottom-full z-50 mb-2 ${posClass} ${widthClass} rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 text-left text-xs font-normal leading-relaxed text-[var(--text)] shadow-[0_16px_40px_rgba(0,0,0,0.4)]`}
        >
          {title ? (
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[var(--primary)]">
              {title}
            </span>
          ) : null}
          <span className="block text-[var(--text-muted)]">{content}</span>
        </span>
      ) : null}
    </span>
  );
}

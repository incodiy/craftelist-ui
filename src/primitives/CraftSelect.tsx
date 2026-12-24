"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface CraftSelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface CraftSelectProps {
  id?: string;
  label?: string;
  value: string;
  options: CraftSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  placement?: "auto" | "top" | "bottom";
  onChange: (value: string) => void;
  className?: string;
}

export function CraftSelect({
  id,
  label,
  value,
  options,
  placeholder = "Pilih opsi...",
  disabled = false,
  placement = "auto",
  onChange,
  className = "",
}: CraftSelectProps) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(placement === "top");
  const rootRef = useRef<HTMLDivElement>(null);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        if (placement === "top") setOpenUp(true);
        else if (placement === "bottom") setOpenUp(false);
        else if (rootRef.current && typeof window !== "undefined") {
          const rect = rootRef.current.getBoundingClientRect();
          setOpenUp(window.innerHeight - rect.bottom < 220 && rect.top > 220);
        }
      }
      return next;
    });
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const selected = options.find((opt) => opt.value === value);

  return (
    <div ref={rootRef} className={`relative space-y-1.5 ${open ? "z-50" : "z-10"} ${className}`.trim()}>
      {label ? (
        <label htmlFor={id} className="block text-xs font-semibold text-[var(--text)]">
          {label}
        </label>
      ) : null}

      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={handleToggle}
        className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border bg-[var(--surface)] px-3.5 py-2 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/15"
            : "border-[var(--border)] hover:border-[var(--primary)]/50 hover:bg-[var(--surface-elevated)]/40"
        }`}
      >
        <span className={`truncate ${selected ? "font-medium text-[var(--text)]" : "text-[var(--text-muted)]"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
            open ? "rotate-180 text-[var(--primary)]" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="listbox"
          className={`absolute left-0 right-0 z-50 max-h-60 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 p-1.5 shadow-[0_12px_32px_rgba(35,23,18,0.16)] backdrop-blur-md space-y-0.5 ${
            openUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={opt.disabled}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  isSelected
                    ? "bg-[var(--primary)]/12 text-[var(--primary)]"
                    : "text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                }`}
              >
                <div className="min-w-0">
                  <p className={`text-xs ${isSelected ? "font-bold" : "font-medium"}`}>{opt.label}</p>
                  {opt.description ? (
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{opt.description}</p>
                  ) : null}
                </div>
                {isSelected ? (
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

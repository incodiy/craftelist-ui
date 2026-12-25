"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export interface CraftSelectOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  leading?: ReactNode;
  searchText?: string;
  disabled?: boolean;
}

export interface CraftSelectProps {
  id?: string;
  label?: string;
  labelAddon?: ReactNode;
  value: string;
  options: CraftSelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  loading?: boolean;
  searchable?: boolean;
  disabled?: boolean;
  placement?: "auto" | "top" | "bottom";
  onChange: (value: string) => void;
  className?: string;
}

export function CraftSelect({
  id,
  label,
  labelAddon,
  value,
  options,
  placeholder = "Pilih opsi...",
  searchPlaceholder = "Cari opsi...",
  emptyMessage = "Tidak ada data tersedia.",
  loading = false,
  searchable = false,
  disabled = false,
  placement = "auto",
  onChange,
  className = "",
}: CraftSelectProps) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(placement === "top");
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setQuery("");
        if (placement === "top") setOpenUp(true);
        else if (placement === "bottom") setOpenUp(false);
        else if (rootRef.current && typeof window !== "undefined") {
          const rect = rootRef.current.getBoundingClientRect();
          setOpenUp(window.innerHeight - rect.bottom < 260 && rect.top > 260);
        }
      }
      return next;
    });
  };

  useEffect(() => {
    if (!open) return;
    if (searchable) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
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
  }, [open, searchable]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const hay = `${opt.label} ${opt.description ?? ""} ${opt.badge ?? ""} ${opt.searchText ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [options, query]);

  const selected = options.find((opt) => opt.value === value);

  return (
    <div ref={rootRef} className={`relative space-y-1.5 ${open ? "z-50" : "z-10"} ${className}`.trim()}>
      {label ? (
        <div className="flex items-center gap-1.5">
          <label htmlFor={id} className="block text-xs font-semibold text-[var(--text)]">
            {label}
          </label>
          {labelAddon}
        </div>
      ) : null}

      <button
        id={id}
        type="button"
        disabled={disabled || loading}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={handleToggle}
        className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border bg-[var(--surface)] px-3 py-2 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/15"
            : "border-[var(--border)] hover:border-[var(--primary)]/50 hover:bg-[var(--surface-elevated)]/40"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected?.leading ? <span className="shrink-0">{selected.leading}</span> : null}
          <span className={`truncate ${selected ? "font-medium text-[var(--text)]" : "text-[var(--text-muted)]"}`}>
            {loading ? "Memuat opsi..." : selected ? selected.label : placeholder}
          </span>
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
          className={`absolute left-0 right-0 z-50 rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 p-1.5 shadow-[0_12px_32px_rgba(35,23,18,0.16)] backdrop-blur-md ${
            openUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {searchable ? (
            <div className="mb-1.5 flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]/60 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full bg-transparent text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
            </div>
          ) : null}

          <div className="max-h-60 space-y-0.5 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-[var(--text-muted)]">{emptyMessage}</p>
            ) : (
              filtered.map((opt) => {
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
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      isSelected
                        ? "bg-[var(--primary)]/12 text-[var(--primary)]"
                        : "text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {opt.leading ? <span className="shrink-0">{opt.leading}</span> : null}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className={`truncate text-xs ${isSelected ? "font-bold" : "font-medium"}`}>
                            {opt.label}
                          </p>
                          {opt.badge ? (
                            <span className="rounded bg-[var(--surface-elevated)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                              {opt.badge}
                            </span>
                          ) : null}
                        </div>
                        {opt.description ? (
                          <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">{opt.description}</p>
                        ) : null}
                      </div>
                    </div>
                    {isSelected ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

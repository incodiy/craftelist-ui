"use client";

import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTHS_SHORT_ID = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];
const WEEKDAYS_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function getJakartaTodayIso(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
}

function parseIsoParts(iso: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return { y, m: mo - 1, d };
}

function toIso(y: number, m0: number, d: number): string {
  return `${String(y).padStart(4, "0")}-${String(m0 + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function formatDisplayDate(iso: string): string {
  const p = parseIsoParts(iso);
  if (!p) return "";
  return `${String(p.d).padStart(2, "0")} ${MONTHS_SHORT_ID[p.m]} ${p.y}`;
}

function formatManualSeed(iso: string): string {
  const p = parseIsoParts(iso);
  if (!p) return "";
  return `${String(p.d).padStart(2, "0")}/${String(p.m + 1).padStart(2, "0")}/${p.y}`;
}

function parseManualDate(raw: string): string | null {
  const t = raw.trim();
  if (!t) return "";
  const isoTry = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(t);
  if (isoTry) {
    const candidate = toIso(Number(isoTry[1]), Number(isoTry[2]) - 1, Number(isoTry[3]));
    return parseIsoParts(candidate) ? candidate : null;
  }
  const dmyTry = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(t);
  if (dmyTry) {
    const candidate = toIso(Number(dmyTry[3]), Number(dmyTry[2]) - 1, Number(dmyTry[1]));
    return parseIsoParts(candidate) ? candidate : null;
  }
  const digits = t.replace(/\D/g, "");
  if (digits.length === 8) {
    const candidate = toIso(Number(digits.slice(4, 8)), Number(digits.slice(2, 4)) - 1, Number(digits.slice(0, 2)));
    return parseIsoParts(candidate) ? candidate : null;
  }
  return null;
}

export interface CraftDateInputProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (isoDate: string) => void;
  min?: string;
  max?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  allowClear?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Modern portal-based date picker matching Warm Artisanal Bakery tokens.
 * - Single click anywhere on the field opens the custom calendar popover.
 * - Double click switches inline to manual typing (DD/MM/YYYY or YYYY-MM-DD).
 */
export function CraftDateInput({
  id,
  ariaLabel,
  value,
  onChange,
  min,
  max,
  placeholder = "Pilih tanggal",
  required = false,
  disabled = false,
  allowClear = true,
  size = "md",
  className = "",
}: CraftDateInputProps) {
  const todayIso = useMemo(() => getJakartaTodayIso(), []);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualText, setManualText] = useState("");
  const [manualError, setManualError] = useState(false);
  const [viewMode, setViewMode] = useState<"days" | "months">("days");
  const [coords, setCoords] = useState({ top: -9999, left: -9999, ready: false });

  const initialParts = parseIsoParts(value) ?? parseIsoParts(todayIso) ?? { y: 2026, m: 0, d: 1 };
  const [viewYear, setViewYear] = useState(initialParts.y);
  const [viewMonth, setViewMonth] = useState(initialParts.m);

  const triggerRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const manualRef = useRef<HTMLInputElement>(null);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, []);

  const syncPopoverPos = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const popW = 296;
    const popH = 342;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let top = r.bottom + 8;
    if (top + popH > vh - 12 && r.top - popH - 8 >= 12) {
      top = r.top - popH - 8;
    } else if (top + popH > vh - 12) {
      top = Math.max(12, vh - popH - 12);
    }
    const left = Math.max(12, Math.min(vw - popW - 12, r.left));
    setCoords({ top, left, ready: true });
  }, []);

  useLayoutEffect(() => {
    if (!open || !mounted) return;
    syncPopoverPos();
  }, [open, mounted, syncPopoverPos, viewMode, viewMonth, viewYear]);

  useEffect(() => {
    if (!open) {
      setCoords((p) => ({ ...p, ready: false }));
      return;
    }
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || popRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onResize = () => syncPopoverPos();
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, syncPopoverPos]);

  useEffect(() => {
    if (manualMode) {
      requestAnimationFrame(() => {
        manualRef.current?.focus();
        manualRef.current?.select();
      });
    }
  }, [manualMode]);

  const isDisabledDay = (iso: string) =>
    Boolean((min && iso < min) || (max && iso > max));

  const openCalendar = () => {
    if (disabled) return;
    const p = parseIsoParts(value) ?? parseIsoParts(todayIso) ?? { y: 2026, m: 0, d: 1 };
    setViewYear(p.y);
    setViewMonth(p.m);
    setViewMode("days");
    setOpen(true);
  };

  const handleFieldClick = () => {
    if (disabled || manualMode) return;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      openCalendar();
    }, 170);
  };

  const handleFieldDoubleClick = () => {
    if (disabled) return;
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    setOpen(false);
    setManualError(false);
    setManualText(formatManualSeed(value));
    setManualMode(true);
  };

  const commitManual = () => {
    const parsed = parseManualDate(manualText);
    if (parsed === null || (parsed && isDisabledDay(parsed))) {
      setManualError(true);
      return;
    }
    if (required && !parsed) {
      setManualError(true);
      return;
    }
    setManualError(false);
    setManualMode(false);
    onChange(parsed);
  };

  const gridDays = useMemo(() => {
    const first = new Date(Date.UTC(viewYear, viewMonth, 1));
    const startOffset = (first.getUTCDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const prevMonthDays = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();
    const cells: { iso: string; day: number; outside: boolean }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({ iso: toIso(py, pm, d), day: d, outside: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ iso: toIso(viewYear, viewMonth, d), day: d, outside: false });
    }
    const rem = 42 - cells.length;
    for (let d = 1; d <= rem; d++) {
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({ iso: toIso(ny, nm, d), day: d, outside: true });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const heightClass = size === "sm" ? "min-h-9 px-2.5 text-xs" : "min-h-10 px-3 text-sm";

  const shiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(dt.getUTCFullYear());
    setViewMonth(dt.getUTCMonth());
  };

  const popover =
    open && mounted
      ? createPortal(
          <div
            ref={popRef}
            role="dialog"
            aria-label="Pemilih tanggal"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              zIndex: 9999,
              opacity: coords.ready ? 1 : 0,
              transform: coords.ready ? "scale(1)" : "scale(0.97)",
              transition: "opacity 150ms ease, transform 150ms ease",
              width: "296px",
            }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-3.5 text-[var(--text)] shadow-[0_22px_54px_rgba(0,0,0,0.45)] backdrop-blur-xl"
          >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() => (viewMode === "days" ? shiftMonth(-1) : setViewYear((y) => y - 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]/60 text-[var(--text)] transition hover:border-[var(--primary)]/50 hover:text-[var(--primary)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode((m) => (m === "days" ? "months" : "days"))}
                className="rounded-lg px-2.5 py-1 text-xs font-bold text-[var(--text)] transition hover:bg-[var(--surface-elevated)] hover:text-[var(--primary)]"
              >
                {viewMode === "days" ? `${MONTHS_ID[viewMonth]} ${viewYear}` : `${viewYear}`}
              </button>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() => (viewMode === "days" ? shiftMonth(1) : setViewYear((y) => y + 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]/60 text-[var(--text)] transition hover:border-[var(--primary)]/50 hover:text-[var(--primary)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {viewMode === "months" ? (
              <div className="grid grid-cols-3 gap-1.5 py-1">
                {MONTHS_SHORT_ID.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setViewMonth(idx);
                      setViewMode("days");
                    }}
                    className={`rounded-xl py-2 text-xs font-semibold transition ${
                      idx === viewMonth
                        ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                        : "text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  {WEEKDAYS_ID.map((wd) => (
                    <span key={wd} className="py-1">
                      {wd}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-0.5">
                  {gridDays.map((cell) => {
                    const selected = cell.iso === value;
                    const isToday = cell.iso === todayIso;
                    const dis = isDisabledDay(cell.iso);
                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={dis}
                        onClick={() => {
                          onChange(cell.iso);
                          setOpen(false);
                        }}
                        className={`flex h-8 w-full items-center justify-center rounded-lg font-mono text-xs tabular-nums transition disabled:cursor-not-allowed disabled:opacity-30 ${
                          selected
                            ? "bg-[var(--primary)] font-bold text-[var(--primary-fg)] shadow-sm"
                            : isToday
                              ? "border border-[var(--primary)]/50 bg-[var(--primary)]/10 font-bold text-[var(--primary)] hover:bg-[var(--primary)]/20"
                              : cell.outside
                                ? "text-[var(--text-muted)]/50 hover:bg-[var(--surface-elevated)]/60"
                                : "text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                        }`}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* Footer */}
            <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5 text-[11px]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isDisabledDay(todayIso)}
                  onClick={() => {
                    onChange(todayIso);
                    setOpen(false);
                  }}
                  className="rounded-lg bg-[var(--primary)]/12 px-2.5 py-1 font-semibold text-[var(--primary)] transition hover:bg-[var(--primary)]/20 disabled:opacity-40"
                >
                  Hari Ini
                </button>
                {allowClear && !required && value ? (
                  <button
                    type="button"
                    onClick={() => {
                      onChange("");
                      setOpen(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-1 font-medium text-[var(--text-muted)] transition hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
                  >
                    <X className="h-3 w-3" /> Hapus
                  </button>
                ) : null}
              </div>
              <span className="text-[10px] text-[var(--text-muted)]">2× klik: ketik manual</span>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div ref={triggerRef} className={`relative w-full ${className}`.trim()}>
      {manualMode ? (
        <input
          ref={manualRef}
          id={id}
          type="text"
          value={manualText}
          aria-label={ariaLabel}
          placeholder="DD/MM/YYYY"
          onChange={(e) => {
            setManualText(e.target.value);
            setManualError(false);
          }}
          onBlur={commitManual}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitManual();
            } else if (e.key === "Escape") {
              setManualError(false);
              setManualMode(false);
            }
          }}
          className={`w-full rounded-xl border bg-[var(--surface)] font-mono tabular-nums text-[var(--text)] focus:outline-none focus:ring-2 ${heightClass} ${
            manualError
              ? "border-[var(--danger)] ring-2 ring-[var(--danger)]/20"
              : "border-[var(--primary)] ring-[var(--primary)]/25"
          }`}
        />
      ) : (
        <div
          id={id}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabel ?? placeholder}
          aria-haspopup="dialog"
          aria-expanded={open}
          title="1× klik: pilih dari kalender • 2× klik: ketik tanggal manual"
          onClick={handleFieldClick}
          onDoubleClick={handleFieldDoubleClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openCalendar();
            }
          }}
          className={`flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-xl border bg-[var(--surface)] transition focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 ${heightClass} ${
            disabled ? "cursor-not-allowed opacity-50" : "hover:border-[var(--primary)]/50 hover:bg-[var(--surface-elevated)]/40"
          } ${open ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/15" : "border-[var(--border)]"}`}
        >
          <span
            className={`truncate font-mono tabular-nums ${
              value ? "font-medium text-[var(--text)]" : "text-[var(--text-muted)]"
            }`}
          >
            {value ? formatDisplayDate(value) : placeholder}
          </span>
          <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
        </div>
      )}
      {manualError ? (
        <p className="mt-1 text-[10px] font-medium text-[var(--danger-fg)]">
          Format tanggal tidak valid (contoh: 26/12/2026)
        </p>
      ) : null}
      {popover}
    </div>
  );
}

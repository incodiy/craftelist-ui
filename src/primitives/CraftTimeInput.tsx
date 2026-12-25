"use client";

import { Clock, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

const QUICK_PRESETS = ["07:00", "08:00", "10:00", "12:00", "15:00", "17:00", "20:00", "21:00", "22:00"];
const QUICK_MINUTES = [0, 15, 30, 45];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

function pad2(n: number): string {
  return String(Math.max(0, Math.min(99, n))).padStart(2, "0");
}

function parseTimeParts(raw: string): { h: number; m: number } | null {
  const match = /^(\d{2}):(\d{2})$/.exec(raw.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return { h, m };
}

function parseManualTime(raw: string): string | null {
  const t = raw.trim();
  if (!t) return "";
  const colon = /^(\d{1,2})[:.](\d{1,2})$/.exec(t);
  if (colon) {
    const h = Number(colon[1]);
    const m = Number(colon[2]);
    return h >= 0 && h <= 23 && m >= 0 && m <= 59 ? `${pad2(h)}:${pad2(m)}` : null;
  }
  const digits = t.replace(/\D/g, "");
  if (digits.length === 4) {
    const h = Number(digits.slice(0, 2));
    const m = Number(digits.slice(2, 4));
    return h >= 0 && h <= 23 && m >= 0 && m <= 59 ? `${pad2(h)}:${pad2(m)}` : null;
  }
  return null;
}

export interface CraftTimeInputProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (hhmm: string) => void;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Modern portal-based 24-hour time picker mirroring CraftDateInput UX:
 * - Single click anywhere on the field opens the custom time picker popover.
 * - Double click switches inline to manual keyboard input (HH:MM).
 */
export function CraftTimeInput({
  id,
  ariaLabel,
  value,
  onChange,
  placeholder = "Pilih jam",
  disabled = false,
  allowClear = true,
  size = "md",
  className = "",
}: CraftTimeInputProps) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualText, setManualText] = useState("");
  const [manualError, setManualError] = useState(false);
  const [coords, setCoords] = useState({ top: -9999, left: -9999, ready: false });

  const parsed = parseTimeParts(value) ?? { h: 8, m: 0 };
  const [draftHour, setDraftHour] = useState(parsed.h);
  const [draftMinute, setDraftMinute] = useState(parsed.m);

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

  useEffect(() => {
    const p = parseTimeParts(value);
    if (p) {
      setDraftHour(p.h);
      setDraftMinute(p.m);
    }
  }, [value]);

  const reposition = useCallback(() => {
    const trig = triggerRef.current;
    const pop = popRef.current;
    if (!trig || !pop) return;
    const r = trig.getBoundingClientRect();
    const pr = pop.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 10;

    let top = r.bottom + 8;
    if (top + pr.height > vh - margin && r.top - pr.height - 8 >= margin) {
      top = r.top - pr.height - 8;
    }
    top = Math.max(margin, Math.min(top, vh - pr.height - margin));

    let left = r.left;
    if (left + pr.width > vw - margin) {
      left = Math.max(margin, r.right - pr.width);
    }
    left = Math.max(margin, Math.min(left, vw - pr.width - margin));
    setCoords({ top, left, ready: true });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setCoords((prev) => ({ ...prev, ready: false }));
      return;
    }
    reposition();
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [open, reposition]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popRef.current &&
        !popRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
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

  useEffect(() => {
    if (manualMode) {
      manualRef.current?.focus();
      manualRef.current?.select();
    }
  }, [manualMode]);

  function openPicker() {
    if (disabled || manualMode) return;
    const p = parseTimeParts(value);
    if (p) {
      setDraftHour(p.h);
      setDraftMinute(p.m);
    }
    setOpen(true);
  }

  function enterManualMode() {
    if (disabled) return;
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    setOpen(false);
    setManualError(false);
    setManualText(value);
    setManualMode(true);
  }

  function handleFieldClick() {
    if (disabled || manualMode) return;
    if (clickTimerRef.current) return;
    clickTimerRef.current = setTimeout(() => {
      clickTimerRef.current = null;
      openPicker();
    }, 180);
  }

  function commitManual() {
    const parsedVal = parseManualTime(manualText);
    if (parsedVal === null) {
      setManualError(true);
      return;
    }
    setManualError(false);
    setManualMode(false);
    if (parsedVal === "" && !allowClear) return;
    onChange(parsedVal);
  }

  function applyTime(h: number, m: number) {
    setDraftHour(h);
    setDraftMinute(m);
    onChange(`${pad2(h)}:${pad2(m)}`);
  }

  const heightCls = size === "sm" ? "h-8 px-2.5 text-xs" : "min-h-10 px-3 text-sm";

  return (
    <div className={`relative ${className}`}>
      <div
        ref={triggerRef}
        id={id}
        role={manualMode ? undefined : "button"}
        tabIndex={disabled || manualMode ? -1 : 0}
        aria-label={ariaLabel}
        aria-expanded={manualMode ? undefined : open}
        aria-haspopup={manualMode ? undefined : "dialog"}
        title="Klik 1× untuk pilih jam · Klik 2× untuk ketik manual (JJ:MM)"
        onClick={handleFieldClick}
        onDoubleClick={enterManualMode}
        onKeyDown={(e) => {
          if (manualMode) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker();
          }
        }}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-[var(--surface)] font-mono tabular-nums transition focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25 ${
          manualError
            ? "border-[var(--danger)]"
            : open
              ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/20"
              : "border-[var(--border)] hover:border-[var(--primary)]/50"
        } ${heightCls} ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
      >
        {manualMode ? (
          <input
            ref={manualRef}
            type="text"
            inputMode="numeric"
            placeholder="JJ:MM"
            value={manualText}
            aria-label={ariaLabel ?? "Ketik jam manual"}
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
                e.preventDefault();
                setManualError(false);
                setManualMode(false);
              }
            }}
            className="w-full bg-transparent font-mono text-xs tabular-nums text-[var(--text)] focus:outline-none"
          />
        ) : (
          <>
            <span className={value ? "text-[var(--text)]" : "text-[var(--text-muted)]"}>
              {value || placeholder}
            </span>
            <span className="flex shrink-0 items-center gap-1">
              {allowClear && value && !disabled ? (
                <button
                  type="button"
                  aria-label="Hapus jam"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange("");
                  }}
                  className="rounded p-0.5 text-[var(--text-muted)] transition hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
              <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            </span>
          </>
        )}
      </div>

      {open && mounted
        ? createPortal(
            <div
              ref={popRef}
              role="dialog"
              aria-label="Pilih jam"
              style={{
                position: "fixed",
                top: coords.top,
                left: coords.left,
                visibility: coords.ready ? "visible" : "hidden",
              }}
              className="z-[140] w-[280px] rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-3.5 shadow-[0_24px_56px_rgba(0,0,0,0.48)] backdrop-blur-xl"
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border)]/60 pb-2.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Format 24 Jam
                  </p>
                  <p className="font-mono text-lg font-bold tabular-nums text-[var(--primary)]">
                    {pad2(draftHour)}:{pad2(draftMinute)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => applyTime(draftHour, (draftMinute + 59) % 60)}
                    className="h-7 rounded-lg border border-[var(--border)] px-2 text-xs font-bold text-[var(--text)] hover:border-[var(--primary)]/50"
                    title="Kurangi 1 menit"
                  >
                    −1m
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTime(draftHour, (draftMinute + 1) % 60)}
                    className="h-7 rounded-lg border border-[var(--border)] px-2 text-xs font-bold text-[var(--text)] hover:border-[var(--primary)]/50"
                    title="Tambah 1 menit"
                  >
                    +1m
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Jam (00–23)
                  </p>
                  <div className="grid grid-cols-6 gap-1">
                    {HOURS.map((h) => {
                      const active = h === draftHour;
                      return (
                        <button
                          key={h}
                          type="button"
                          onClick={() => applyTime(h, draftMinute)}
                          className={`h-7 rounded-lg font-mono text-[11px] tabular-nums transition ${
                            active
                              ? "bg-[var(--primary)] font-bold text-[var(--primary-fg)]"
                              : "bg-[var(--surface-elevated)]/60 text-[var(--text)] hover:bg-[var(--primary)]/20"
                          }`}
                        >
                          {pad2(h)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Menit Cepat
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {QUICK_MINUTES.map((m) => {
                      const active = m === draftMinute;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => applyTime(draftHour, m)}
                          className={`h-8 rounded-lg font-mono text-xs tabular-nums transition ${
                            active
                              ? "bg-[var(--primary)] font-bold text-[var(--primary-fg)]"
                              : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--primary)]/50"
                          }`}
                        >
                          :{pad2(m)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Preset
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {QUICK_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          onChange(preset);
                          setOpen(false);
                        }}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]/40 px-2 py-1 font-mono text-[10px] tabular-nums text-[var(--text)] transition hover:border-[var(--primary)]/60 hover:text-[var(--primary)]"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)]/60 pt-2.5">
                {allowClear ? (
                  <button
                    type="button"
                    onClick={() => {
                      onChange("");
                      setOpen(false);
                    }}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]"
                  >
                    Hapus
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-[var(--primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--primary-fg)] transition hover:brightness-110"
                >
                  Selesai
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";

export interface SlidingTabItem<T extends string = string> {
  id: T;
  label: string;
  badge?: string | number;
}

export interface CraftSlidingTabsProps<T extends string = string> {
  tabs: ReadonlyArray<SlidingTabItem<T>>;
  activeId: T;
  ariaLabel?: string;
  onChange: (id: T) => void;
  className?: string;
}

interface PillRect {
  left: number;
  width: number;
  ready: boolean;
}

/**
 * Modern pill tab bar featuring a smooth gliding hover indicator that travels
 * across tabs with the pointer plus a gliding active indicator pill.
 */
export function CraftSlidingTabs<T extends string = string>({
  tabs,
  activeId,
  ariaLabel = "Navigasi Tab",
  onChange,
  className = "",
}: CraftSlidingTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [activePill, setActivePill] = useState<PillRect>({ left: 0, width: 0, ready: false });
  const [hoverPill, setHoverPill] = useState<PillRect>({ left: 0, width: 0, ready: false });
  const [isHovering, setIsHovering] = useState(false);

  const measureActive = useCallback(() => {
    const btn = btnRefs.current[activeId];
    if (!btn) return;
    setActivePill({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
  }, [activeId]);

  useLayoutEffect(() => {
    measureActive();
    const onResize = () => measureActive();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [measureActive, tabs.length]);

  const handleHover = (id: string) => {
    const btn = btnRefs.current[id];
    if (!btn) return;
    setHoverPill({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
    setIsHovering(true);
  };

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      onMouseLeave={() => setIsHovering(false)}
      className={`relative inline-flex max-w-full flex-wrap items-center gap-1 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]/90 p-1.5 shadow-[0_2px_10px_rgba(35,23,18,0.06)] backdrop-blur-sm ${className}`.trim()}
    >
      {/* Liquid gliding hover highlight */}
      <span
        aria-hidden="true"
        style={{
          transform: `translate3d(${hoverPill.left}px, 0, 0)`,
          width: `${hoverPill.width}px`,
          opacity: isHovering && hoverPill.ready ? 1 : 0,
          transition:
            "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), width 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease",
        }}
        className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 rounded-xl bg-[color-mix(in_srgb,var(--primary)_16%,var(--surface-elevated))] ring-1 ring-[var(--primary)]/25"
      />

      {/* Gliding active tab pill */}
      <span
        aria-hidden="true"
        style={{
          transform: `translate3d(${activePill.left}px, 0, 0)`,
          width: `${activePill.width}px`,
          opacity: activePill.ready ? 1 : 0,
          transition:
            "transform 300ms cubic-bezier(0.22, 1, 0.36, 1), width 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease",
        }}
        className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 rounded-xl bg-[var(--primary)] shadow-[0_6px_18px_rgba(196,120,70,0.32)]"
      />

      {tabs.map((t) => {
        const active = t.id === activeId;
        return (
          <button
            key={t.id}
            ref={(el) => {
              btnRefs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onMouseEnter={() => handleHover(t.id)}
            onFocus={() => handleHover(t.id)}
            onBlur={() => setIsHovering(false)}
            onClick={() => onChange(t.id)}
            className={`relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/50 ${
              active
                ? "text-[var(--primary-fg)]"
                : "text-[var(--text)] hover:text-[var(--primary)]"
            }`}
          >
            <span>{t.label}</span>
            {t.badge !== undefined ? (
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                  active
                    ? "bg-white/20 text-[var(--primary-fg)]"
                    : "bg-[var(--surface-elevated)] text-[var(--text-muted)]"
                }`}
              >
                {t.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

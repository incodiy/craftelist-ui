"use client";

import { HelpCircle } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export interface InfoTooltipProps {
  title?: string;
  content: ReactNode;
  children?: ReactNode;
  align?: "left" | "right" | "center";
  widthClass?: string;
}

interface TooltipCoords {
  top: number;
  left: number;
  arrowLeft: number;
  placement: "top" | "bottom";
  ready: boolean;
}

const VIEWPORT_MARGIN = 12;
const TRIGGER_GAP = 10;

/**
 * Accessible portal-based popover tooltip rendered into `document.body` so it never
 * clips inside overflow-scrolled tables or sticky headers. Auto-flips top/bottom and
 * clamps horizontally within the viewport.
 */
export function InfoTooltip({
  title,
  content,
  children,
  align = "center",
  widthClass = "w-72",
}: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<TooltipCoords>({
    top: -9999,
    left: -9999,
    arrowLeft: 14,
    placement: "top",
    ready: false,
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const tip = tipRef.current;
    if (!trigger || !tip) return;

    const tr = trigger.getBoundingClientRect();
    const tipW = tip.offsetWidth || 288;
    const tipH = tip.offsetHeight || 64;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let placement: "top" | "bottom" = "top";
    let top = tr.top - tipH - TRIGGER_GAP;
    if (top < VIEWPORT_MARGIN && vh - tr.bottom - TRIGGER_GAP >= tipH + VIEWPORT_MARGIN) {
      placement = "bottom";
      top = tr.bottom + TRIGGER_GAP;
    } else if (top < VIEWPORT_MARGIN) {
      top = Math.max(VIEWPORT_MARGIN, Math.min(vh - tipH - VIEWPORT_MARGIN, tr.bottom + TRIGGER_GAP));
      placement = top >= tr.bottom ? "bottom" : "top";
    }

    const triggerCenterX = tr.left + tr.width / 2;
    let left: number;
    if (align === "right") {
      left = tr.right - tipW;
    } else if (align === "left") {
      left = tr.left;
    } else {
      left = triggerCenterX - tipW / 2;
    }
    left = Math.max(VIEWPORT_MARGIN, Math.min(vw - tipW - VIEWPORT_MARGIN, left));

    const arrowLeft = Math.max(14, Math.min(tipW - 14, triggerCenterX - left));

    setCoords({ top, left, arrowLeft, placement, ready: true });
  }, [align]);

  useLayoutEffect(() => {
    if (!open || !mounted) return;
    updatePosition();
  }, [open, mounted, updatePosition, title, content]);

  useEffect(() => {
    if (!open) {
      setCoords((prev) => ({ ...prev, ready: false }));
      return;
    }
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || tipRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScroll = () => setOpen(false);
    const onResize = () => updatePosition();

    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open, updatePosition]);

  const tooltipNode =
    open && mounted
      ? createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              zIndex: 9999,
              opacity: coords.ready ? 1 : 0,
              transform: coords.ready
                ? "translateY(0)"
                : coords.placement === "top"
                  ? "translateY(4px)"
                  : "translateY(-4px)",
              transition: "opacity 140ms ease, transform 140ms ease",
            }}
            className={`${widthClass} max-w-[calc(100vw-24px)] rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 text-left text-xs font-normal leading-relaxed text-[var(--text)] shadow-[0_18px_44px_rgba(0,0,0,0.45)]`}
          >
            <span
              aria-hidden="true"
              style={{ left: `${coords.arrowLeft}px` }}
              className={`absolute h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-[var(--border)] bg-[var(--surface-elevated)] ${
                coords.placement === "top"
                  ? "-bottom-[6px] border-b border-r"
                  : "-top-[6px] border-l border-t"
              }`}
            />
            {title ? (
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[var(--primary)]">
                {title}
              </span>
            ) : null}
            <span className="block text-[var(--text-muted)]">{content}</span>
          </div>,
          document.body,
        )
      : null;

  return (
    <span
      className="inline-flex max-w-full min-w-0 items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={title ? `Penjelasan: ${title}` : "Lihat penjelasan"}
        aria-expanded={open}
        className="inline-flex max-w-full min-w-0 cursor-help items-center gap-1 rounded-md text-left focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50"
      >
        {children ?? (
          <HelpCircle
            className="h-3.5 w-3.5 text-[var(--text-muted)] transition hover:text-[var(--primary)]"
            aria-hidden="true"
          />
        )}
      </button>
      {tooltipNode}
    </span>
  );
}

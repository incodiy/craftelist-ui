"use client";

import type { ReactNode } from "react";

export type StatCardTone = "neutral" | "primary" | "success" | "warning" | "info" | "danger";

const ICON_TONE: Record<StatCardTone, string> = {
  neutral: "bg-[var(--surface-elevated)] text-[var(--text)]",
  primary: "bg-[var(--primary)]/12 text-[var(--primary)]",
  success: "bg-[var(--success-bg)] text-[var(--success-fg)]",
  warning: "bg-[var(--warning-bg)] text-[var(--warning-fg)]",
  info: "bg-[var(--info-bg)] text-[var(--info-fg)]",
  danger: "bg-[var(--danger-bg)] text-[var(--danger-fg)]",
};

const VALUE_TONE: Record<StatCardTone, string> = {
  neutral: "text-[var(--text)]",
  primary: "text-[var(--primary)]",
  success: "text-[var(--success-fg)]",
  warning: "text-[var(--warning-fg)]",
  info: "text-[var(--info-fg)]",
  danger: "text-[var(--danger-fg)]",
};

const BAR_TONE: Record<StatCardTone, string> = {
  neutral: "bg-[var(--text-muted)]",
  primary: "bg-[var(--primary)]",
  success: "bg-[var(--success)]",
  warning: "bg-[var(--warning)]",
  info: "bg-[var(--info)]",
  danger: "bg-[var(--danger)]",
};

export interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  tone?: StatCardTone;
  active?: boolean;
  loading?: boolean;
  progress?: number;
  progressLabel?: string;
  pulse?: boolean;
  compact?: boolean;
  footer?: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  tone = "neutral",
  active = false,
  loading = false,
  progress,
  progressLabel,
  pulse = false,
  compact = false,
  footer,
  onClick,
  className = "",
}: StatCardProps) {
  const interactive = typeof onClick === "function";
  const clampedProgress =
    typeof progress === "number" ? Math.max(0, Math.min(100, Math.round(progress))) : null;
  const baseClass = [
    compact
      ? "group relative flex w-full flex-col justify-between overflow-hidden rounded-xl border p-2.5 text-left transition-all duration-200"
      : "group relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-200",
    active
      ? "border-[var(--primary)]/45 bg-[color-mix(in_srgb,var(--primary)_4%,var(--surface))] shadow-[0_6px_20px_rgba(154,75,38,0.09)]"
      : "border-[var(--border)]/80 bg-[var(--surface)] shadow-[0_1px_2px_rgba(35,23,18,0.03)]",
    interactive
      ? "cursor-pointer hover:-translate-y-0.5 hover:border-[var(--primary)]/40 hover:shadow-[0_8px_22px_rgba(35,23,18,0.07)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/35"
      : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {active ? (
        <span
          className={`pointer-events-none absolute inset-x-0 top-0 h-0.5 ${BAR_TONE[tone]}`}
          aria-hidden="true"
        />
      ) : null}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          {pulse ? (
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${BAR_TONE[tone]}`} />
              <span className={`relative inline-flex h-2 w-2 rounded-full ${BAR_TONE[tone]}`} />
            </span>
          ) : null}
          <p
            className={
              compact
                ? "text-[11px] font-semibold leading-tight text-[var(--text-muted)]"
                : "text-xs font-semibold text-[var(--text-muted)]"
            }
          >
            {label}
          </p>
        </div>
        {icon ? (
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 ${
              interactive ? "group-hover:scale-105" : ""
            } ${ICON_TONE[tone]}`}
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className={compact ? "mt-1" : "mt-2"}>
        {loading ? (
          <div className={compact ? "h-6 w-16 animate-pulse rounded-lg bg-[var(--surface-elevated)]" : "h-7 w-24 animate-pulse rounded-lg bg-[var(--surface-elevated)]"} />
        ) : (
          <p
            className={`font-mono font-bold leading-tight tracking-tight tabular-nums ${
              compact ? "text-lg" : "text-2xl"
            } ${VALUE_TONE[tone]}`}
          >
            {value}
          </p>
        )}
        {subtitle ? (
          <p className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">{subtitle}</p>
        ) : null}
        {clampedProgress !== null && !loading ? (
          <div className="mt-2 space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${BAR_TONE[tone]}`}
                style={{ width: `${clampedProgress}%` }}
              />
            </div>
            {progressLabel ? (
              <p className="text-[10px] font-semibold text-[var(--text-muted)] tabular-nums">
                {progressLabel}
              </p>
            ) : null}
          </div>
        ) : null}
        {footer && !loading ? <div className="mt-2">{footer}</div> : null}
      </div>
    </>
  );

  if (interactive) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={baseClass}>
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
}

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

const TONE_CLASS: Record<StatusTone, string> = {
  success: "bg-[var(--success-bg)] text-[var(--success-fg)] border-[var(--success)]/25",
  warning: "bg-[var(--warning-bg)] text-[var(--warning-fg)] border-[var(--warning)]/30",
  danger: "bg-[var(--danger-bg)] text-[var(--danger-fg)] border-[var(--danger)]/25",
  info: "bg-[var(--info-bg)] text-[var(--info-fg)] border-[var(--info)]/25",
  neutral: "bg-[var(--surface-elevated)] text-[var(--text)] border-[var(--border)]",
};

const DOT_CLASS: Record<StatusTone, string> = {
  success: "bg-[var(--success)]",
  warning: "bg-[var(--warning)]",
  danger: "bg-[var(--danger)]",
  info: "bg-[var(--info)]",
  neutral: "bg-[var(--text-muted)]",
};

export interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  dot?: boolean;
  className?: string;
}

export function StatusBadge({
  label,
  tone = "neutral",
  dot = false,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-4 ${TONE_CLASS[tone]} ${className}`.trim()}
    >
      {dot ? <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASS[tone]}`} aria-hidden="true" /> : null}
      <span>{label}</span>
    </span>
  );
}

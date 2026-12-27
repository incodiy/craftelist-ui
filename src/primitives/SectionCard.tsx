import type { ReactNode } from "react";
import { SurfaceCard } from "./SurfaceCard";

export interface SectionCardProps {
  /** Optional numbered prefix (e.g. "1" -> "1. Title"). */
  step?: string | number;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  /** Right-aligned badge, count, or compact control next to section title. */
  aside?: ReactNode;
  elevated?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Canonical numbered section card matching the `/settings/payment-gateway` layout:
 * uppercase tracked section title, concise subtitle, optional right-side badge/action.
 */
export function SectionCard({
  step,
  title,
  subtitle,
  icon,
  aside,
  elevated = false,
  className = "",
  children,
}: SectionCardProps) {
  const heading = step !== undefined ? `${step}. ${title}` : title;
  return (
    <SurfaceCard elevated={elevated} className={`space-y-5 ${className}`.trim()}>
      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {icon ? <span className="shrink-0 text-[var(--primary)]">{icon}</span> : null}
            <h2 className="text-sm font-bold uppercase tracking-wide text-[var(--text)]">
              {heading}
            </h2>
          </div>
          {aside ? <div className="flex flex-wrap items-center gap-1.5">{aside}</div> : null}
        </div>
        {subtitle ? <p className="text-xs text-[var(--text-muted)]">{subtitle}</p> : null}
      </div>
      {children}
    </SurfaceCard>
  );
}

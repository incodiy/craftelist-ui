import type { ReactNode } from "react";

export interface SurfaceCardProps {
  children: ReactNode;
  elevated?: boolean;
  className?: string;
}

export function SurfaceCard({ children, elevated = false, className = "" }: SurfaceCardProps) {
  const bg = elevated ? "bg-[var(--surface-elevated)]" : "bg-[var(--surface)]";
  return (
    <div
      className={`rounded-2xl border border-[var(--border)] p-5 shadow-[0_1px_2px_rgba(35,23,18,0.04),0_8px_24px_-12px_rgba(35,23,18,0.10)] transition-shadow ${bg} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

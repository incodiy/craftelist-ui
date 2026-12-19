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
      className={`rounded-2xl border border-[var(--border)] p-4 ${bg} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

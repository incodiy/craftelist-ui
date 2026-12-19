export interface SkeletonBlockProps {
  className?: string;
  label?: string;
}

export function SkeletonBlock({ className = "h-4 w-full", label = "Memuat data..." }: SkeletonBlockProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`animate-pulse rounded-lg bg-[var(--surface-elevated)] ${className}`.trim()}
    />
  );
}

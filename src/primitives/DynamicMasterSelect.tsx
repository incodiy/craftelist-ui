"use client";

export interface MasterOption {
  id: string;
  label: string;
}

export interface DynamicMasterSelectProps {
  id: string;
  label: string;
  value: string;
  options: readonly MasterOption[];
  loading?: boolean;
  error?: string | null;
  placeholder?: string;
  onChange: (value: string) => void;
}

/**
 * Dynamic master entity dropdown driven strictly by API /masters/* data (Invariant #9).
 */
export function DynamicMasterSelect({
  id,
  label,
  value,
  options,
  loading = false,
  error = null,
  placeholder = "Pilih data...",
  onChange,
}: DynamicMasterSelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-[var(--text)]">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={loading || Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[40px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:opacity-60"
      >
        <option value="">{loading ? "Memuat opsi..." : placeholder}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
      </select>
      {error ? <p className="text-xs text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}

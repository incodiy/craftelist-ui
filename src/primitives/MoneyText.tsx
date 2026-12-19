import { formatGram, formatPercent, formatRupiah, type DecimalString } from "../money/decimal";

export type MoneyDisplayMode = "rupiah" | "gram" | "percent";

export interface MoneyTextProps {
  value: DecimalString;
  mode?: MoneyDisplayMode;
  decimals?: number;
  className?: string;
}

export function MoneyText({ value, mode = "rupiah", decimals, className = "" }: MoneyTextProps) {
  const formatted =
    mode === "gram"
      ? formatGram(value, decimals)
      : mode === "percent"
        ? formatPercent(value, decimals)
        : formatRupiah(value);

  return (
    <span className={`font-mono tabular-nums ${className}`.trim()}>
      {formatted}
    </span>
  );
}

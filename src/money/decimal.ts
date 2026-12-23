/**
 * Exact DecimalString utilities (zero floating-point arithmetic, Invariant #11).
 */

export type DecimalString = string;

const DECIMAL_RE = /^(-)?(\d+)(?:\.(\d+))?$/;

export interface ParsedDecimal {
  negative: boolean;
  integerPart: string;
  fractionPart: string;
}

export function parseDecimalString(input: DecimalString): ParsedDecimal {
  const trimmed = input.trim();
  const match = DECIMAL_RE.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid DecimalString: "${input}"`);
  }
  const negative = Boolean(match[1]);
  const integerPart = match[2].replace(/^0+(?=\d)/, "");
  const fractionPart = match[3] ?? "";
  const isZero = integerPart === "0" && /^0*$/.test(fractionPart);
  return {
    negative: negative && !isZero,
    integerPart,
    fractionPart,
  };
}

function addThousandSeparators(intStr: string, sep: string): string {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

function roundFractionHalfUp(
  intPart: string,
  fracPart: string,
  scale: number
): { intPart: string; fracPart: string } {
  if (scale <= 0) {
    const bump = fracPart.length > 0 && Number(fracPart[0]) >= 5;
    const val = BigInt(intPart) + (bump ? 1n : 0n);
    return { intPart: val.toString(), fracPart: "" };
  }
  const padded = fracPart.padEnd(scale + 1, "0");
  const keep = padded.slice(0, scale);
  const nextDigit = Number(padded[scale]);
  if (nextDigit < 5) {
    return { intPart, fracPart: keep };
  }
  const combined = BigInt(intPart + keep) + 1n;
  const combinedStr = combined.toString().padStart(scale + 1, "0");
  return {
    intPart: combinedStr.slice(0, combinedStr.length - scale),
    fracPart: combinedStr.slice(combinedStr.length - scale),
  };
}

export function formatRupiah(value: DecimalString): string {
  const parsed = parseDecimalString(value);
  const rounded = roundFractionHalfUp(parsed.integerPart, parsed.fractionPart, 0);
  const formatted = addThousandSeparators(rounded.intPart, ".");
  const isZero = rounded.intPart === "0";
  return parsed.negative && !isZero ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

/**
 * Null-safe wrapper over `formatRupiah` for UI display (zero floating-point arithmetic).
 */
export function formatIdr(value?: DecimalString | null): string {
  if (value === null || value === undefined || value.trim() === "") {
    return "Rp 0";
  }
  return formatRupiah(value);
}

export function formatGram(value: DecimalString, decimals = 1): string {
  const parsed = parseDecimalString(value);
  const rounded = roundFractionHalfUp(parsed.integerPart, parsed.fractionPart, decimals);
  const intFormatted = addThousandSeparators(rounded.intPart, ".");
  const suffix = decimals > 0 ? `,${rounded.fracPart}` : "";
  const sign = parsed.negative ? "-" : "";
  return `${sign}${intFormatted}${suffix} g`;
}

export function formatPercent(value: DecimalString, decimals = 2): string {
  const parsed = parseDecimalString(value);
  const rounded = roundFractionHalfUp(parsed.integerPart, parsed.fractionPart, decimals);
  const suffix = decimals > 0 ? `,${rounded.fracPart}` : "";
  const sign = parsed.negative ? "-" : "";
  return `${sign}${rounded.intPart}${suffix}%`;
}

"use client";

import type { ReactNode } from "react";

export interface PriceRangeBarProps {
  bestHpp: number;
  activeHpp: number;
  worstHpp: number;
  sellingPriceLow: number;
  sellingPriceHigh: number;
  /** Optional Fase 3 market benchmark range */
  marketMin?: number | null;
  marketMax?: number | null;
  formatMoney?: (val: number) => string;
  className?: string;
  footer?: ReactNode;
}

const DEFAULT_FMT = (v: number) =>
  `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Math.round(v))}`;

/**
 * WCAG AA Light/Dark horizontal range bar comparing Best ↔ Active ↔ Worst HPP
 * against Selling Price Min–Max (with optional market benchmark slot for Fase 3).
 */
export function PriceRangeBar({
  bestHpp,
  activeHpp,
  worstHpp,
  sellingPriceLow,
  sellingPriceHigh,
  marketMin = null,
  marketMax = null,
  formatMoney = DEFAULT_FMT,
  className = "",
  footer,
}: PriceRangeBarProps) {
  const safeBest = Number.isFinite(bestHpp) ? Math.max(0, bestHpp) : 0;
  const safeActive = Number.isFinite(activeHpp) ? Math.max(0, activeHpp) : 0;
  const safeWorst = Number.isFinite(worstHpp) ? Math.max(safeBest, worstHpp) : safeActive;
  const safeSellLo = Number.isFinite(sellingPriceLow) ? Math.max(0, sellingPriceLow) : 0;
  const safeSellHi = Number.isFinite(sellingPriceHigh) ? Math.max(safeSellLo, sellingPriceHigh) : safeSellLo;
  const hasPrice = safeSellLo > 0 || safeSellHi > 0;
  const hasMarket =
    marketMin !== null &&
    marketMax !== null &&
    Number.isFinite(marketMin) &&
    Number.isFinite(marketMax) &&
    marketMax >= marketMin;

  const upperRaw = Math.max(
    safeWorst,
    safeActive,
    hasPrice ? safeSellHi : 0,
    hasMarket ? (marketMax as number) : 0,
  );
  const maxScale = upperRaw > 0 ? upperRaw * 1.08 : 1;
  const pct = (v: number) => `${Math.max(0, Math.min(100, (v / maxScale) * 100)).toFixed(2)}%`;

  const hppLeft = pct(safeBest);
  const hppWidth = pct(Math.max(0, safeWorst - safeBest));
  const activePos = pct(safeActive);
  const sellLeft = pct(safeSellLo);
  const sellWidth = pct(Math.max(0, safeSellHi - safeSellLo));
  const isEroded = hasPrice && safeSellLo > 0 && safeSellLo < safeActive;

  return (
    <div className={`space-y-2.5 ${className}`}>
      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
        <span className="text-[var(--text-muted)]">Rentang HPP vs Harga Jual</span>
        <span
          className={`font-mono tabular-nums ${
            !hasPrice
              ? "text-[var(--info-fg)]"
              : isEroded
                ? "text-[var(--danger-fg)]"
                : "text-[var(--success-fg)]"
          }`}
        >
          {!hasPrice ? "Harga belum diisi" : isEroded ? "Di bawah HPP" : "Sehat"}
        </span>
      </div>

      <div
        role="img"
        aria-label={`HPP terbaik ${formatMoney(safeBest)}, aktif ${formatMoney(safeActive)}, terburuk ${formatMoney(safeWorst)}${hasPrice ? `, harga jual ${formatMoney(safeSellLo)} sampai ${formatMoney(safeSellHi)}` : ""}`}
        className="relative h-8 w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]"
      >
        {hasMarket ? (
          <div
            data-testid="market-zone"
            className="absolute inset-y-0 border-x border-[var(--info)]/50 bg-[var(--info-bg)]/55"
            style={{
              left: pct(marketMin as number),
              width: pct(Math.max(0, (marketMax as number) - (marketMin as number))),
            }}
          />
        ) : null}

        <div
          data-testid="hpp-band"
          className="absolute top-2 h-2 rounded-full bg-[var(--warning)]/70"
          style={{ left: hppLeft, width: `max(6px, ${hppWidth})` }}
        />

        <div
          data-testid="hpp-active-marker"
          className="absolute top-1 h-4 w-1 -translate-x-1/2 rounded-full bg-[var(--danger)]"
          style={{ left: activePos }}
        />

        {hasPrice ? (
          <div
            data-testid="sell-band"
            className={`absolute bottom-1.5 h-2 rounded-full ${
              isEroded ? "bg-[var(--danger)]/85" : "bg-[var(--success)]/85"
            }`}
            style={{ left: sellLeft, width: `max(8px, ${sellWidth})` }}
          />
        ) : null}
      </div>

      <div className="grid grid-cols-3 gap-2 text-[10px]">
        <div className="space-y-0.5">
          <p className="text-[var(--text-muted)]">HPP Terbaik</p>
          <p className="font-mono font-bold tabular-nums text-[var(--text)]">{formatMoney(safeBest)}</p>
        </div>
        <div className="space-y-0.5 text-center">
          <p className="text-[var(--text-muted)]">HPP Aktif</p>
          <p className="font-mono font-bold tabular-nums text-[var(--danger-fg)]">{formatMoney(safeActive)}</p>
        </div>
        <div className="space-y-0.5 text-right">
          <p className="text-[var(--text-muted)]">HPP Terburuk</p>
          <p className="font-mono font-bold tabular-nums text-[var(--text)]">{formatMoney(safeWorst)}</p>
        </div>
      </div>

      {hasPrice ? (
        <div className="flex items-center justify-between border-t border-[var(--border)]/70 pt-2 text-[10px]">
          <span className="text-[var(--text-muted)]">Target Harga Jual</span>
          <span className="font-mono font-bold tabular-nums text-[var(--text)]">
            {safeSellLo === safeSellHi
              ? formatMoney(safeSellLo)
              : `${formatMoney(safeSellLo)} – ${formatMoney(safeSellHi)}`}
          </span>
        </div>
      ) : null}

      {footer}
    </div>
  );
}

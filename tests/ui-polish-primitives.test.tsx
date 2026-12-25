import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  AppFooter,
  ConfirmDialog,
  ContextualGuideBanner,
  DetailDrawer,
  GuideAutoCollapseContext,
  InfoTooltip,
  RowActions,
  StatCard,
  StatusBadge,
  ThemeToggle,
  UserMenu,
} from "../src/primitives";

function luminance(hex: string): number {
  const clean = hex.replace("#", "");
  const rgb = [0, 2, 4].map((idx) => {
    const c = parseInt(clean.slice(idx, idx + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function extractTokens(css: string, blockSelector: string): Record<string, string> {
  const start = css.indexOf(blockSelector);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  const body = css.slice(open + 1, close);
  const map: Record<string, string> = {};
  for (const m of body.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    map[m[1]] = m[2];
  }
  return map;
}

describe("design-tokens WCAG contrast (>= 4.5:1)", () => {
  const css = readFileSync(resolve(__dirname, "../src/styles/design-tokens.css"), "utf8");
  const light = extractTokens(css, '[data-theme="light"]');
  const dark = extractTokens(css, '[data-theme="dark"]');

  it.each([
    ["light", light],
    ["dark", dark],
  ])("passes contrast checks for %s mode", (_mode, t) => {
    expect(contrastRatio(t["text"], t["surface"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["text-muted"], t["surface"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["primary-fg"], t["primary"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["success-fg"], t["success-bg"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["warning-fg"], t["warning-bg"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["danger-fg"], t["danger-bg"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t["info-fg"], t["info-bg"])).toBeGreaterThanOrEqual(4.5);
  });
});

describe("DRY UI polish primitives", () => {
  it("renders compact icon-only ThemeToggle and toggles aria-pressed", () => {
    render(<ThemeToggle initialTheme="light" />);
    const btn = screen.getByRole("button", { name: /mode gelap/i });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(btn);
    expect(screen.getByRole("button", { name: /mode terang/i })).toHaveAttribute("aria-pressed", "true");
  });

  it("renders interactive StatCard and fires click handler", () => {
    const onClick = vi.fn();
    render(<StatCard label="Menunggu Bayar" value={2} tone="warning" active onClick={onClick} />);
    const card = screen.getByRole("button", { name: /Menunggu Bayar/i });
    expect(card).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders RowActions with View, Edit, and overflow menu closing on Escape", () => {
    const onView = vi.fn();
    const onEdit = vi.fn();
    const onVoid = vi.fn();
    render(
      <RowActions
        onView={onView}
        onEdit={onEdit}
        overflowItems={[{ id: "void", label: "Void Pesanan", danger: true, onSelect: onVoid }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Lihat detail/i }));
    fireEvent.click(screen.getByRole("button", { name: /^Edit$/i }));
    expect(onView).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Aksi lainnya/i }));
    expect(screen.getByRole("menuitem", { name: /Void Pesanan/i })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menuitem", { name: /Void Pesanan/i })).not.toBeInTheDocument();
  });

  it("renders UserMenu dropdown and triggers logout", () => {
    const onLogout = vi.fn();
    render(<UserMenu initials="OW" email="owner@ovenibu.demo.local" roleLabel="OWNER" onLogout={onLogout} />);
    fireEvent.click(screen.getByRole("button", { name: /Menu akun/i }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Keluar/i }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("renders AppFooter with honest API status and StatusBadge with dot", () => {
    render(<AppFooter appName="Craftelist" version="0.1.0" apiStatus="online" />);
    expect(screen.getByText("API Online")).toBeInTheDocument();
    expect(screen.getByText("v0.1.0")).toBeInTheDocument();

    render(<StatusBadge label="Menunggu Bayar" tone="warning" dot />);
    expect(screen.getByText("Menunggu Bayar")).toBeInTheDocument();
  });

  it("portals InfoTooltip into document.body and closes on Escape", () => {
    render(
      <InfoTooltip
        align="right"
        title="Ringkasan Pembayaran"
        content="Total tagihan dibandingkan nominal yang sudah dibayar."
      />,
    );
    const trigger = screen.getByRole("button", { name: /Ringkasan Pembayaran/i });
    fireEvent.mouseEnter(trigger);
    const tip = screen.getByRole("tooltip");
    expect(tip.parentElement).toBe(document.body);
    expect(tip).toHaveTextContent("Total tagihan dibandingkan nominal yang sudah dibayar.");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("renders ContextualGuideBanner compact mode with stacked guide items and hover title tooltip", () => {
    render(
      <ContextualGuideBanner
        storageKey="test-compact"
        title="Panduan Ringkas Sangat Panjang"
        summary="Ringkasan singkat cara membaca data."
        compact
        defaultOpen
        items={[
          { term: "Item A", description: "Deskripsi A" },
          { term: "Item B", description: "Deskripsi B" },
        ]}
      />,
    );
    expect(screen.getByText("Item A")).toBeInTheDocument();
    expect(screen.getByText("Item B")).toBeInTheDocument();
    const titleTrigger = screen.getByRole("button", { name: /Penjelasan: Panduan Ringkas Sangat Panjang/i });
    fireEvent.mouseEnter(titleTrigger);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Ringkasan singkat cara membaca data.");
  });

  it("auto-collapses ContextualGuideBanner via GuideAutoCollapseContext and lets user override manually", () => {
    render(
      <GuideAutoCollapseContext.Provider value={false}>
        <ContextualGuideBanner
          storageKey="test-auto"
          title="Panduan Otomatis"
          summary="Isi panduan."
          compact
          items={[{ term: "Term X", description: "Desc X" }]}
        />
      </GuideAutoCollapseContext.Provider>,
    );
    expect(screen.queryByText("Term X")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Tampilkan Panduan Otomatis/i }));
    expect(screen.getByText("Term X")).toBeInTheDocument();
  });

  it("renders compact StatCard cleanly", () => {
    render(<StatCard compact label="Total Peringatan" value={8} tone="danger" />);
    expect(screen.getByText("Total Peringatan")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();
  });

  it("portals DetailDrawer and ConfirmDialog to document.body with backdrop blur", () => {
    const onClose = vi.fn();
    render(
      <div style={{ transform: "translateY(0)" }}>
        <DetailDrawer open onClose={onClose} title="Detail Uji">
          <p>Isi modal</p>
        </DetailDrawer>
        <ConfirmDialog
          open
          title="Konfirmasi Uji"
          description="Lanjutkan?"
          onConfirm={onClose}
          onCancel={onClose}
        />
      </div>,
    );
    const dialogs = screen.getAllByRole("dialog");
    expect(dialogs).toHaveLength(2);
    for (const dlg of dialogs) {
      expect(dlg.parentElement?.parentElement).toBe(document.body);
      const backdrop = dlg.parentElement?.querySelector("[data-modal-backdrop]") as HTMLElement | null;
      expect(backdrop).not.toBeNull();
      expect(backdrop?.tagName).toBe("DIV");
      expect(backdrop?.className).toContain("fixed");
      expect(backdrop?.style.backdropFilter).toContain("blur(12px)");
    }
  });
});

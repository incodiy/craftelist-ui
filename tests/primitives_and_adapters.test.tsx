import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DynamicMasterSelect } from "../src/primitives/DynamicMasterSelect";
import { EmptyState } from "../src/primitives/EmptyState";
import { ErrorState } from "../src/primitives/ErrorState";
import { MoneyText } from "../src/primitives/MoneyText";
import { OfflineStatusBanner } from "../src/primitives/OfflineStatusBanner";
import { SkeletonBlock } from "../src/primitives/SkeletonBlock";
import { StatusBadge } from "../src/primitives/StatusBadge";
import { SurfaceCard } from "../src/primitives/SurfaceCard";
import { THEME_COOKIE_NAME, ThemeToggle } from "../src/primitives/ThemeToggle";

describe("Shared primitives & 4-State UX", () => {
  it("renders RSC-safe primitives with tabular-nums money formatting", () => {
    render(
      <SurfaceCard elevated>
        <StatusBadge label="CUKUP" tone="success" />
        <MoneyText value="35027" mode="rupiah" />
        <SkeletonBlock label="Memuat HPP" />
      </SurfaceCard>
    );
    expect(screen.getByText("CUKUP")).toBeInTheDocument();
    expect(screen.getByText("Rp 35.027")).toHaveClass("tabular-nums");
    expect(screen.getByRole("status", { name: "Memuat HPP" })).toBeInTheDocument();
  });

  it("renders EmptyState, ErrorState with working retry, and OfflineStatusBanner", () => {
    const onRetry = vi.fn();
    render(
      <div>
        <EmptyState title="Belum ada resep" description="Mulai buat resep pertama." />
        <ErrorState message="Koneksi terputus" onRetry={onRetry} />
        <OfflineStatusBanner isOffline pendingCount={3} />
      </div>
    );
    expect(screen.getByText("Belum ada resep")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Coba Lagi/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/3 transaksi antre/i)).toBeInTheDocument();
  });

  it("toggles light/dark theme and writes craftelist_theme cookie", () => {
    const onChange = vi.fn();
    render(<ThemeToggle initialTheme="light" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /Aktifkan mode gelap/i }));
    expect(onChange).toHaveBeenCalledWith("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.cookie).toContain(`${THEME_COOKIE_NAME}=dark`);
  });

  it("renders DynamicMasterSelect options and handles selection", () => {
    const onChange = vi.fn();
    render(
      <DynamicMasterSelect
        id="warehouse-select"
        label="Gudang"
        value=""
        options={[
          { id: "wh-1", label: "Gudang Utama" },
          { id: "wh-2", label: "Gudang Chiller" },
        ]}
        onChange={onChange}
      />
    );
    fireEvent.change(screen.getByLabelText("Gudang"), { target: { value: "wh-2" } });
    expect(onChange).toHaveBeenCalledWith("wh-2");
  });

  it("builds and exports all 7 Craft* thin adapters in dist/index.d.ts", () => {
    const dtsPath = path.resolve(__dirname, "../dist/index.d.ts");
    expect(fs.existsSync(dtsPath)).toBe(true);
    const dts = fs.readFileSync(dtsPath, "utf-8");
    for (const adapter of [
      "CraftTable",
      "CraftForm",
      "CraftMedia",
      "CraftPayment",
      "CraftLocation",
      "CraftEditor",
      "CraftInspector",
    ]) {
      expect(dts).toContain(`declare function ${adapter}`);
    }
  });
});

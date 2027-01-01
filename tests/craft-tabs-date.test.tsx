import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { CraftDateInput } from "../src/primitives/CraftDateInput";
import { CraftSlidingTabs } from "../src/primitives/CraftSlidingTabs";
import { RowActions } from "../src/primitives/RowActions";

describe("CraftSlidingTabs", () => {
  it("renders tabs, updates selection on click, and exposes aria-selected", () => {
    const onChange = vi.fn();
    render(
      <CraftSlidingTabs
        tabs={[
          { id: "a", label: "Pembelian Bahan" },
          { id: "b", label: "Hutang Supplier", badge: 2 },
        ]}
        activeId="a"
        onChange={onChange}
      />,
    );

    const tabA = screen.getByRole("tab", { name: "Pembelian Bahan" });
    const tabB = screen.getByRole("tab", { name: /Hutang Supplier/i });
    expect(tabA.getAttribute("aria-selected")).toBe("true");
    expect(tabB.getAttribute("aria-selected")).toBe("false");

    fireEvent.mouseEnter(tabB);
    fireEvent.click(tabB);
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("isolates horizontal scroll outside the pill track to prevent scrollbar clipping", () => {
    const { rerender } = render(
      <CraftSlidingTabs
        tabs={[
          { id: "settlements", label: "Settlement Gateway (0)" },
          { id: "clearing", label: "Clearing Belum Cair (0)" },
          { id: "ar", label: "Piutang B2B (AR)" },
        ]}
        activeId="ar"
        onChange={vi.fn()}
      />,
    );

    const tablist = screen.getByRole("tablist");
    expect(tablist.className).toContain("overflow-hidden");
    expect(tablist.className).not.toContain("overflow-x-auto");
    expect(tablist.parentElement?.className).toContain("overflow-x-auto");

    // Dynamic label update must re-render cleanly without clipping class regression.
    rerender(
      <CraftSlidingTabs
        tabs={[
          { id: "settlements", label: "Settlement Gateway (12)" },
          { id: "clearing", label: "Clearing Belum Cair (4)" },
          { id: "ar", label: "Piutang B2B (AR)" },
        ]}
        activeId="ar"
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("tab", { name: "Settlement Gateway (12)" })).toBeTruthy();
  });
});

describe("CraftDateInput", () => {
  it("formats ISO dates in Indonesian and supports double-click manual entry", () => {
    const onChange = vi.fn();
    render(<CraftDateInput id="d-test" ariaLabel="Tanggal Uji" value="2026-12-26" onChange={onChange} />);

    const trigger = screen.getByRole("button", { name: "Tanggal Uji" });
    expect(trigger.textContent).toContain("26 Des 2026");

    fireEvent.doubleClick(trigger);
    const input = screen.getByLabelText("Tanggal Uji") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "05/01/2027" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("2027-01-05");
  });

  it("opens calendar popover on single click", async () => {
    vi.useFakeTimers();
    try {
      render(<CraftDateInput id="d-pop" ariaLabel="Tanggal Pop" value="2026-12-26" onChange={vi.fn()} />);
      fireEvent.click(screen.getByRole("button", { name: "Tanggal Pop" }));
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(screen.getByRole("dialog", { name: "Pemilih tanggal" })).toBeTruthy();
      expect(screen.getByText("Desember 2026")).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("RowActions history button", () => {
  it("renders optional history icon button and invokes onHistory", () => {
    const onHistory = vi.fn();
    render(<RowActions onView={vi.fn()} onHistory={onHistory} historyLabel="Lihat riwayat" />);
    fireEvent.click(screen.getByRole("button", { name: "Lihat riwayat" }));
    expect(onHistory).toHaveBeenCalledTimes(1);
  });
});

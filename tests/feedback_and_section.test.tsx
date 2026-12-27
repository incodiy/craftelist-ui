import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CraftSlidingTabs } from "../src/primitives/CraftSlidingTabs";
import { FeedbackBanner, NoticeCallout } from "../src/primitives/FeedbackBanner";
import { SectionCard } from "../src/primitives/SectionCard";

describe("FeedbackBanner", () => {
  it("renders nothing when feedback is null", () => {
    const { container } = render(<FeedbackBanner feedback={null} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders alert role for error and calls onDismiss", () => {
    const onDismiss = vi.fn();
    render(
      <FeedbackBanner
        feedback={{ kind: "error", text: "Gagal menyimpan data." }}
        onDismiss={onDismiss}
      />,
    );
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Gagal menyimpan data.");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pesan" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("renders status role for success", () => {
    render(<FeedbackBanner feedback={{ kind: "success", text: "Berhasil disimpan." }} />);
    expect(screen.getByRole("status").textContent).toContain("Berhasil disimpan.");
  });
});

describe("NoticeCallout", () => {
  it("renders optional title and body content", () => {
    render(
      <NoticeCallout tone="warning" title="Mode Production">
        Periksa kredensial sebelum menyimpan.
      </NoticeCallout>,
    );
    expect(screen.getByText("Mode Production")).toBeTruthy();
    expect(screen.getByText("Periksa kredensial sebelum menyimpan.")).toBeTruthy();
  });
});

describe("SectionCard", () => {
  it("renders numbered uppercase section heading, subtitle, and aside", () => {
    render(
      <SectionCard step={1} title="Konfigurasi" subtitle="Deskripsi singkat." aside={<span>Badge</span>}>
        <div>Isi section</div>
      </SectionCard>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "1. Konfigurasi" })).toBeTruthy();
    expect(screen.getByText("Deskripsi singkat.")).toBeTruthy();
    expect(screen.getByText("Badge")).toBeTruthy();
    expect(screen.getByText("Isi section")).toBeTruthy();
  });
});

describe("CraftSlidingTabs pill variant with icon", () => {
  it("renders icon and compact pill styling by default", () => {
    render(
      <CraftSlidingTabs
        tabs={[
          { id: "config", label: "Konfigurasi", icon: <span data-testid="ic-cfg" /> },
          { id: "logs", label: "Log Webhook" },
        ]}
        activeId="config"
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByTestId("ic-cfg")).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Konfigurasi" }).getAttribute("aria-selected")).toBe("true");
  });
});

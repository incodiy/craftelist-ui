import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CraftTimeInput } from "../src/primitives/CraftTimeInput";

describe("CraftTimeInput", () => {
  it("opens popover on single click and picks a preset time", () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    render(<CraftTimeInput ariaLabel="Jam Cut-Off" value="08:00" onChange={onChange} />);

    const trigger = screen.getByRole("button", { name: "Jam Cut-Off" });
    fireEvent.click(trigger);
    act(() => {
      vi.advanceTimersByTime(220);
    });

    expect(screen.getByRole("dialog", { name: "Pilih jam" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "15:00" }));
    expect(onChange).toHaveBeenCalledWith("15:00");
    vi.useRealTimers();
  });

  it("switches to manual typing on double click and commits valid HH:MM", () => {
    const onChange = vi.fn();
    render(<CraftTimeInput ariaLabel="Jam Buka" value="08:00" onChange={onChange} />);

    const trigger = screen.getByRole("button", { name: "Jam Buka" });
    fireEvent.doubleClick(trigger);

    const input = screen.getByPlaceholderText("JJ:MM");
    fireEvent.change(input, { target: { value: "0930" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("09:30");
  });
});

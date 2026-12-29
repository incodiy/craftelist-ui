import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PriceRangeBar } from "../src/primitives/PriceRangeBar";

describe("PriceRangeBar", () => {
  it("shows honest missing price state when selling price is zero", () => {
    render(
      <PriceRangeBar
        bestHpp={12000}
        activeHpp={15000}
        worstHpp={18000}
        sellingPriceLow={0}
        sellingPriceHigh={0}
      />,
    );
    expect(screen.getByText("Harga belum diisi")).toBeTruthy();
    expect(screen.queryByTestId("sell-band")).toBeNull();
  });

  it("flags margin erosion when selling price low is below active HPP", () => {
    render(
      <PriceRangeBar
        bestHpp={14000}
        activeHpp={16000}
        worstHpp={20000}
        sellingPriceLow={15000}
        sellingPriceHigh={22000}
      />,
    );
    expect(screen.getByText("Di bawah HPP")).toBeTruthy();
    expect(screen.getByTestId("sell-band")).toBeTruthy();
  });

  it("renders healthy state and optional market zone", () => {
    render(
      <PriceRangeBar
        bestHpp={10000}
        activeHpp={12000}
        worstHpp={14000}
        sellingPriceLow={25000}
        sellingPriceHigh={30000}
        marketMin={22000}
        marketMax={35000}
      />,
    );
    expect(screen.getByText("Sehat")).toBeTruthy();
    expect(screen.getByTestId("market-zone")).toBeTruthy();
  });
});

import { describe, it, expect } from "vitest";
import { estimateCetesGrowth, CETES_ANNUAL_RATE } from "./cetes";

describe("estimateCetesGrowth", () => {
  it("returns principal unchanged for 0 days", () => {
    const { future, gain } = estimateCetesGrowth(1000, 0, CETES_ANNUAL_RATE);
    expect(future).toBeCloseTo(1000, 2);
    expect(gain).toBeCloseTo(0, 2);
  });

  it("grows by ~10.4% over 365 days at CETES_ANNUAL_RATE", () => {
    const { future, gain } = estimateCetesGrowth(1000, 365, CETES_ANNUAL_RATE);
    expect(future).toBeCloseTo(1104, 0);
    expect(gain).toBeCloseTo(104, 0);
  });

  it("returns 0 future for 0 principal", () => {
    const { future, gain } = estimateCetesGrowth(0, 91, CETES_ANNUAL_RATE);
    expect(future).toBe(0);
    expect(gain).toBe(0);
  });

  it("handles 91-day CETES tenor at 10.4%", () => {
    const { future } = estimateCetesGrowth(10000, 91, CETES_ANNUAL_RATE);
    // (1 + 0.104)^(91/365) ≈ 1.02516 → future ≈ 10251.6
    expect(future).toBeGreaterThan(10240);
    expect(future).toBeLessThan(10265);
  });

  it("scales gain with principal (linear at fixed time)", () => {
    const a = estimateCetesGrowth(1000, 91, CETES_ANNUAL_RATE).gain;
    const b = estimateCetesGrowth(2000, 91, CETES_ANNUAL_RATE).gain;
    expect(b / a).toBeCloseTo(2, 5);
  });
});

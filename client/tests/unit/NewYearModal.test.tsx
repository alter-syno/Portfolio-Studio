import { describe, expect, it } from "vitest";
import {
  isNewYearGreetingActive,
  NEW_YEAR_END_MS,
} from "@/NewYear/NewYearModal";

describe("NewYearModal schedule window", () => {
  it("shows through January 3, 2027 and stops automatically after January 3", () => {
    const dec31 = new Date("2026-12-31T23:00:00+08:00").getTime();
    const jan3Night = new Date("2027-01-03T23:59:59+08:00").getTime();
    const jan4Start = new Date("2027-01-04T00:00:00+08:00").getTime();

    expect(isNewYearGreetingActive(dec31)).toBe(true);
    expect(isNewYearGreetingActive(jan3Night)).toBe(true);
    expect(isNewYearGreetingActive(jan4Start)).toBe(false);
    expect(jan4Start).toBe(NEW_YEAR_END_MS);
  });
});

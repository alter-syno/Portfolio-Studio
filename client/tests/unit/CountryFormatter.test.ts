import { describe, expect, it } from "vitest";
import { formatCountryName } from "@/Infrastructure/Analytics/CountryFormatter";

describe("formatCountryName", () => {
  it("resolves ISO-2 country codes to full English country names", () => {
    expect(formatCountryName("PH")).toBe("Philippines");
    expect(formatCountryName("us")).toBe("United States");
    expect(formatCountryName("JP")).toBe("Japan");
  });

  it("handles unknown, local, and empty labels safely", () => {
    expect(formatCountryName("")).toBe("Unknown");
    expect(formatCountryName("ZZ")).toBe("Unknown");
    expect(formatCountryName("Unknown")).toBe("Unknown");
    expect(formatCountryName("Local")).toBe("Local");
    expect(formatCountryName("Philippines")).toBe("Philippines");
  });
});

import { describe, expect, it } from "vitest";
import {
  parseReferrerDomain,
  parseUserAgent,
  resolveCountry,
  resolveVisitorIp,
} from "@/Infrastructure/Analytics/ClientTelemetry";

describe("ClientTelemetry", () => {
  it("resolves real public visitor IP across CDN and proxy headers", () => {
    const cfReq = new Request("https://jhonladines.top/", {
      headers: {
        "cf-connecting-ip": "203.0.113.45",
        "x-forwarded-for": "10.0.0.1, 198.51.100.7",
      },
    });
    expect(resolveVisitorIp(cfReq)).toBe("203.0.113.45");

    const xffReq = new Request("https://jhonladines.top/", {
      headers: {
        "x-forwarded-for": "10.0.0.5, ::ffff:198.51.100.88, 127.0.0.1",
      },
    });
    expect(resolveVisitorIp(xffReq)).toBe("198.51.100.88");

    const localReq = new Request("http://localhost:3000/", {
      headers: { "x-real-ip": "::1" },
    });
    expect(resolveVisitorIp(localReq)).toBe("127.0.0.1");
    expect(resolveCountry(localReq, "127.0.0.1")).toBe("Local");
  });

  it("parses device, browser, OS, and external referrer cleanly", () => {
    const mobile = parseUserAgent(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
    );
    expect(mobile).toEqual({
      deviceType: "Mobile",
      browser: "Safari",
      os: "iOS",
    });

    const desktop = parseUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    );
    expect(desktop).toEqual({
      deviceType: "Desktop",
      browser: "Chrome",
      os: "Windows",
    });

    expect(
      parseReferrerDomain(
        "https://www.google.com/search?q=jhon",
        "jhonladines.top"
      )
    ).toBe("google.com");
    expect(
      parseReferrerDomain("https://jhonladines.top/about", "jhonladines.top")
    ).toBe("Direct");
  });
});

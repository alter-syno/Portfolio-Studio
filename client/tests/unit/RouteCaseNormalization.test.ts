import { describe, expect, it } from "vitest";
import { resolveLowercasePathname } from "@/proxy";

describe("resolveLowercasePathname", () => {
  it("redirects any uppercase or mixed-case client route to lowercase dynamically", () => {
    expect(resolveLowercasePathname("/ABOUT")).toBe("/about");
    expect(resolveLowercasePathname("/Tech-Stack")).toBe("/tech-stack");
    expect(resolveLowercasePathname("/GUESTBOOK")).toBe("/guestbook");
    expect(resolveLowercasePathname("/Articles/My-Post")).toBe(
      "/articles/my-post"
    );
    expect(resolveLowercasePathname("/Admin/Login")).toBe("/admin/login");
  });

  it("does not redirect already-lowercase routes, APIs, or static files", () => {
    expect(resolveLowercasePathname("/")).toBeNull();
    expect(resolveLowercasePathname("/about")).toBeNull();
    expect(resolveLowercasePathname("/api/guestbook/gb-AbC")).toBeNull();
    expect(resolveLowercasePathname("/_next/static/chunk.js")).toBeNull();
    expect(resolveLowercasePathname("/Jhon-Ladines-CV.pdf")).toBeNull();
    expect(resolveLowercasePathname("/og/Home.png")).toBeNull();
  });
});

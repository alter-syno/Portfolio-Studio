import { describe, expect, it } from "vitest";
import {
  GuestbookAdminSchema,
  GuestbookSubmissionSchema,
  ServiceOfferingSchema,
} from "@/Validators/CommunityValidator";

describe("CommunityValidator", () => {
  it("validates a well-formed service offering", () => {
    const parsed = ServiceOfferingSchema.safeParse({
      number: "01",
      title: "Custom MCP Servers",
      tagline: "Connect AI agents safely to real databases.",
      description:
        "Production MCP server engineering with strict input validation and secret masking.",
      deliverables: ["Typed MCP server", "Automated test suite"],
      turnaround: "1 – 2 weeks",
      idealFor: "Startups",
      ctaSubject: "Inquiry: Custom MCP Server",
      tone: "forest",
      active: true,
      sortOrder: 1,
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid guestbook websites and short messages", () => {
    const badSite = GuestbookSubmissionSchema.safeParse({
      name: "Alex",
      website: "ftp://invalid.test",
      message: "Hello from the portfolio!",
    });
    expect(badSite.success).toBe(false);

    const shortMsg = GuestbookSubmissionSchema.safeParse({
      name: "Alex",
      message: "Hi",
    });
    expect(shortMsg.success).toBe(false);
  });

  it("accepts valid guestbook submissions and admin moderation payloads", () => {
    const valid = GuestbookAdminSchema.safeParse({
      name: "Alex",
      handle: "@alexdev",
      website: "https://alex.dev",
      message: "Loved the hanging Claude mascot and editorial layout!",
      approved: false,
    });
    expect(valid.success).toBe(true);
  });
});

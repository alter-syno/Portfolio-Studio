import { describe, expect, it } from "vitest";
import {
  GuestbookAdminSchema,
  GuestbookProfileSettingsSchema,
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
      images: [
        "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto:eco,w_960,c_limit/sample.jpg",
      ],
      approved: false,
    });
    expect(valid.success).toBe(true);
  });

  it("enforces max 5 HTTPS images per guestbook note", () => {
    const tooMany = GuestbookSubmissionSchema.safeParse({
      name: "Alex",
      message: "Here are too many images!",
      images: Array.from(
        { length: 6 },
        (_, i) => `https://res.cloudinary.com/demo/image/upload/img-${i}.webp`
      ),
    });
    expect(tooMany.success).toBe(false);

    const insecure = GuestbookSubmissionSchema.safeParse({
      name: "Alex",
      message: "Trying an insecure image link!",
      images: ["http://example.com/photo.jpg"],
    });
    expect(insecure.success).toBe(false);
  });

  it("enforces required unique username format in guestbook profile settings", () => {
    const empty = GuestbookProfileSettingsSchema.safeParse({
      username: "",
      website: "",
    });
    expect(empty.success).toBe(false);

    const valid = GuestbookProfileSettingsSchema.safeParse({
      username: "@jhon.ladines",
      website: "https://www.jhonladines.top",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.username).toBe("jhon.ladines");
    }
  });
});

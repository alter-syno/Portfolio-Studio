import { z } from "zod";

const ToneEnum = z.enum(["forest", "maroon", "navy", "brown"]);

export const ServiceOfferingSchema = z.object({
  id: z.string().optional(),
  number: z.string().trim().min(1, "Number is required").max(8),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120),
  tagline: z
    .string()
    .trim()
    .min(4, "Tagline must be at least 4 characters")
    .max(220),
  description: z
    .string()
    .trim()
    .min(12, "Description must be at least 12 characters")
    .max(1200),
  deliverables: z
    .array(z.string().trim().min(2))
    .min(1, "Add at least one deliverable"),
  turnaround: z.string().trim().min(2, "Turnaround is required").max(60),
  idealFor: z.string().trim().min(2, "Ideal for is required").max(100),
  ctaSubject: z.string().trim().min(3, "CTA subject is required").max(140),
  tone: ToneEnum,
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
});

export const GuestbookSubmissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(60, "Name must be 60 characters or fewer."),
  handle: z
    .string()
    .trim()
    .max(40, "Handle must be 40 characters or fewer.")
    .optional()
    .or(z.literal("")),
  website: z
    .string()
    .trim()
    .max(180)
    .refine(
      (v) => v === "" || v.startsWith("https://") || v.startsWith("http://"),
      "Website must start with https:// or http://"
    )
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(4, "Please write at least 4 characters.")
    .max(400, "Message must be 400 characters or fewer."),
  images: z
    .array(
      z
        .string()
        .trim()
        .url("Each image must be a valid URL.")
        .refine((v) => v.startsWith("https://"), "Each image must use HTTPS.")
    )
    .max(5, "You can attach up to 5 images per note.")
    .default([]),
});

export const GuestbookAdminSchema = GuestbookSubmissionSchema.extend({
  id: z.string().optional(),
  pinned: z.boolean().default(false),
  approved: z.boolean().default(true),
  createdAt: z.string().optional(),
});

export const GuestbookProfileSettingsSchema = z.object({
  username: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@+/, ""))
    .pipe(
      z
        .string()
        .min(3, "Username is required and must be at least 3 characters.")
        .max(30, "Username must be 30 characters or fewer.")
        .regex(
          /^[a-zA-Z0-9._-]+$/,
          "Username can only use letters, numbers, dots, hyphens, and underscores."
        )
    ),
  website: z
    .string()
    .trim()
    .max(180)
    .refine(
      (v) => v === "" || v.startsWith("https://") || v.startsWith("http://"),
      "Website must start with https:// or http://"
    )
    .optional()
    .or(z.literal("")),
});

export type GuestbookSubmissionInput = z.infer<
  typeof GuestbookSubmissionSchema
>;

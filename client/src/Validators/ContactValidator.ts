import { z } from "zod";

export const ContactMessageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(120, "Name is too long"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address")
    .max(160, "Email is too long"),
  subject: z
    .string()
    .trim()
    .min(3, "Please add a short subject")
    .max(160, "Subject is too long"),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters")
    .max(4000, "Message is too long"),
});

export const ContactSubmissionSchema = ContactMessageSchema.extend({
  website: z.string().max(200).optional(),
  startedAt: z.number().int().positive().optional(),
});

export type ContactMessageInput = z.infer<typeof ContactMessageSchema>;
export type ContactSubmissionInput = z.infer<typeof ContactSubmissionSchema>;

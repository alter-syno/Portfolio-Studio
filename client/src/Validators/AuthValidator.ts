import { z } from "zod";

export const LoginInputSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(2, "Enter your username or email address")
    .max(160, "Identifier is too long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
});

export const CreateAdminSchema = z
  .object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, "Username must be at least 3 characters")
      .max(40, "Username must be at most 40 characters")
      .regex(
        /^[a-z0-9._-]+$/,
        "Username may only contain lowercase letters, numbers, ., _, and -"
      ),
    name: z
      .string()
      .trim()
      .min(2, "Full name is required")
      .max(120, "Full name is too long"),
    email: z.string().trim().toLowerCase().email("Enter a valid email address"),
    password: z
      .string()
      .min(12, "Password must be at least 12 characters")
      .max(128, "Password is too long"),
    confirmPassword: z.string().optional(),
    roleId: z.string().uuid("Select a valid role"),
    profilePhoto: z
      .string()
      .trim()
      .url("Profile photo must be a valid link")
      .optional()
      .or(z.literal("")),
    isActive: z.boolean().default(true),
  })
  .refine(
    (data) =>
      data.confirmPassword === undefined ||
      data.password === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

export const UpdateAdminSchema = z
  .object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, "Username must be at least 3 characters")
      .max(40, "Username must be at most 40 characters")
      .regex(
        /^[a-z0-9._-]+$/,
        "Username may only contain lowercase letters, numbers, ., _, and -"
      )
      .optional(),
    name: z.string().trim().min(2).max(120).optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email address")
      .optional(),
    password: z
      .string()
      .min(12, "New password must be at least 12 characters")
      .max(128)
      .optional()
      .or(z.literal("")),
    confirmPassword: z.string().optional().or(z.literal("")),
    roleId: z.string().uuid("Select a valid role").optional(),
    profilePhoto: z
      .string()
      .trim()
      .url("Profile photo must be a valid link")
      .optional()
      .or(z.literal("")),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (!data.password) return true;
      return (
        data.confirmPassword === undefined ||
        data.password === data.confirmPassword
      );
    },
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

export type LoginInput = z.infer<typeof LoginInputSchema>;
export type CreateAdminInput = z.infer<typeof CreateAdminSchema>;
export type UpdateAdminInput = z.infer<typeof UpdateAdminSchema>;

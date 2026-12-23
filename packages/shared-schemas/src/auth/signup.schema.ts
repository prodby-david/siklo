import { z } from "zod";
import { safeAvatarUrlSchema } from "../common/identifier.schema.js";

export const signupBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .max(255, "Email must be at most 255 characters"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters"),
  contactNumber: z
    .string()
    .trim()
    .min(1, "Contact number must not be empty.")
    .regex(/^09\d{9}$/, "Contact number must be 11 digits starting with 09."),
  avatarUrl: safeAvatarUrlSchema,
});

export const createUserSchema = signupBaseSchema
  .omit({
    avatarUrl: true,
  })
  .extend({
    acceptedPolicies: z.literal(true, {
      error: "You must agree to the Privacy Policy and Terms of Service.",
    }),
  });

export const userProfileSettingSchema = signupBaseSchema
  .omit({
    password: true,
  })
  .extend({
    currentPassword: z.string().max(72).optional().or(z.literal("")),
  });

export type CreateUserDTO = z.infer<typeof createUserSchema>;
export type UserProfileSettingDTO = z.infer<typeof userProfileSettingSchema>;

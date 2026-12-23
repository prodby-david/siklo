import { signupBaseSchema } from "@siklo/shared-schemas";
import { z } from "zod";

export const signupSchema = signupBaseSchema
  .extend({
    confirmPassword: z.string().min(1, "Please confirm your password"),
    acceptedPolicies: z.boolean().refine((value) => value === true, {
      message: "You must agree to the Privacy Policy and Terms of Service.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignupFormData = z.infer<typeof signupSchema>;

export type SignupErrors = Partial<Record<keyof SignupFormData, string>>;

export interface SubmitButtonProps {
  isSubmitting: boolean;
  text: string;
  isRedirecting: boolean;
}

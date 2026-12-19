import { z } from "zod";

const accountName = z
  .string()
  .trim()
  .max(100, "Account name cannot exceed 100 characters")
  .optional()
  .or(z.literal(""));

const eWalletNumber = z
  .string()
  .trim()
  .regex(/^09\d{9}$/, "Mobile number must be 11 digits starting with 09")
  .optional()
  .or(z.literal(""));

const bankAccountNumber = z
  .string()
  .trim()
  .regex(/^\d{7,15}$/, "Bank account number must be 7 to 15 digits")
  .optional()
  .or(z.literal(""));

export const paymentAccountDetailsSchema = z
  .object({
    gcashName: accountName,
    gcashNumber: eWalletNumber,
    mayaName: accountName,
    mayaNumber: eWalletNumber,
    bankName: accountName,
    bankAccountNumber,
  })
  .superRefine((accounts, ctx) => {
    const hasUsableAccount = [
      accounts.gcashNumber,
      accounts.mayaNumber,
      accounts.bankAccountNumber,
    ].some((number) => number && number.trim().length > 0);

    if (!hasUsableAccount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Add at least one payment account number",
      });
    }
  });

export type PaymentAccountDetailsDTO = z.infer<
  typeof paymentAccountDetailsSchema
>;

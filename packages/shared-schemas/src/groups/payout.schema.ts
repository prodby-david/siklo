import { z } from "zod";
import {
  optionalProofSchema,
  uuidSchema,
} from "../common/identifier.schema.js";
import { PAYMENT_METHODS } from "../enums/payment-method.js";
import { validateDigitalTransferProof } from "../common/payment-proof.validation.js";

export const requestAdvancePayoutSchema = z
  .object({
    roundId: uuidSchema,
    accountDetails: z
      .string()
      .trim()
      .min(3, "Receiving account details required")
      .max(500),
    notes: z
      .string()
      .trim()
      .max(200, "Notes cannot exceed 200 characters")
      .optional(),
  })
  .strict();

export const disbursePayoutSchema = z
  .object({
    roundId: uuidSchema,
    paymentMethod: z.enum(PAYMENT_METHODS),
    referenceNumber: z
      .string()
      .trim()
      .max(100, "Reference number cannot exceed 100 characters")
      .optional()
      .or(z.literal("")),
    proofUrl: optionalProofSchema,
  })
  .strict()
  .superRefine((data, ctx) =>
    validateDigitalTransferProof(data, ctx, {
      referenceMessage:
        "Disbursement reference number is required (min 3 characters)",
      proofMessage: "Transfer proof screenshot or receipt is required",
    }),
  );

export const confirmPayoutReceiptSchema = z
  .object({
    roundId: uuidSchema,
    notes: z
      .string()
      .trim()
      .max(200, "Notes cannot exceed 200 characters")
      .optional(),
  })
  .strict();

export type RequestAdvancePayoutDTO = z.infer<
  typeof requestAdvancePayoutSchema
>;
export type DisbursePayoutDTO = z.infer<typeof disbursePayoutSchema>;
export type ConfirmPayoutReceiptDTO = z.infer<
  typeof confirmPayoutReceiptSchema
>;

import { z } from "zod";
import {
  optionalProofSchema,
  uuidSchema,
} from "../common/identifier.schema.js";
import { PAYMENT_METHODS } from "../enums/payment-method.js";
import { validateDigitalTransferProof } from "../common/payment-proof.validation.js";

const DISBURSE_PAYOUT_PROOF_MESSAGES = {
  referenceMessage:
    "Disbursement reference number is required (min 3 characters)",
  proofMessage: "Transfer proof screenshot or receipt is required",
};

const disbursePayoutBaseSchema = z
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
  .strict();

export const disbursePayoutSchema = disbursePayoutBaseSchema.superRefine(
  (data, ctx) =>
    validateDigitalTransferProof(data, ctx, DISBURSE_PAYOUT_PROOF_MESSAGES),
);

export const disbursePayoutFormSchema = disbursePayoutBaseSchema
  .omit({ proofUrl: true })
  .superRefine((data, ctx) =>
    validateDigitalTransferProof(data, ctx, {
      ...DISBURSE_PAYOUT_PROOF_MESSAGES,
      requireProof: false,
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

export type DisbursePayoutDTO = z.infer<typeof disbursePayoutSchema>;
export type DisbursePayoutFormDTO = z.infer<typeof disbursePayoutFormSchema>;
export type ConfirmPayoutReceiptDTO = z.infer<
  typeof confirmPayoutReceiptSchema
>;

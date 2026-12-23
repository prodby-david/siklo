import { z } from "zod";
import { PAYMENT_METHODS } from "../enums/payment-method.js";
import {
  optionalProofSchema,
  uuidSchema,
} from "../common/identifier.schema.js";
import { validateDigitalTransferProof } from "../common/payment-proof.validation.js";

const SUBMIT_PAYMENT_PROOF_MESSAGES = {
  referenceMessage:
    "Transaction reference number is required (min 3 characters)",
  proofMessage: "Payment receipt or proof screenshot is required",
};

const submitPaymentBaseSchema = z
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

export const submitPaymentSchema = submitPaymentBaseSchema.superRefine(
  (data, ctx) =>
    validateDigitalTransferProof(data, ctx, SUBMIT_PAYMENT_PROOF_MESSAGES),
);

export const paymentSubmissionFormSchema = submitPaymentBaseSchema
  .omit({ roundId: true, proofUrl: true })
  .superRefine((data, ctx) =>
    validateDigitalTransferProof(data, ctx, {
      ...SUBMIT_PAYMENT_PROOF_MESSAGES,
      requireProof: false,
    }),
  );

export const rejectPaymentSchema = z
  .object({
    rejectionReason: z
      .string()
      .trim()
      .min(5, "Rejection reason must be at least 5 characters")
      .max(300, "Rejection reason cannot exceed 300 characters"),
    rejectionProofUrl: optionalProofSchema,
  })
  .strict();

export type SubmitPaymentDTO = z.infer<typeof submitPaymentSchema>;
export type PaymentSubmissionFormDTO = z.infer<
  typeof paymentSubmissionFormSchema
>;
export type RejectPaymentDTO = z.infer<typeof rejectPaymentSchema>;

import type { z } from "zod";

interface DigitalProofPayload {
  paymentMethod?: string;
  referenceNumber?: string;
  proofUrl?: string;
}

interface DigitalProofMessages {
  referenceMessage: string;
  proofMessage: string;
  requireProof?: boolean;
}

export function validateDigitalTransferProof(
  data: DigitalProofPayload,
  ctx: z.RefinementCtx,
  messages: DigitalProofMessages,
) {
  if (data.paymentMethod === "CASH") return;

  if (!data.referenceNumber || data.referenceNumber.trim().length < 3) {
    ctx.addIssue({
      code: "custom",
      message: messages.referenceMessage,
      path: ["referenceNumber"],
    });
  }

  if (
    messages.requireProof !== false &&
    (!data.proofUrl || data.proofUrl.trim().length === 0)
  ) {
    ctx.addIssue({
      code: "custom",
      message: messages.proofMessage,
      path: ["proofUrl"],
    });
  }
}

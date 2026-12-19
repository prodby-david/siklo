import { z } from "zod";

export const PAYMENT_METHODS = ["E_WALLET", "BANK_TRANSFER", "CASH"] as const;

export const paymentMethodSchema = z.enum(PAYMENT_METHODS);

export type PaymentMethodType = (typeof PAYMENT_METHODS)[number];

import {
  paymentSubmissionFormSchema,
  type PaymentSubmissionFormDTO,
} from "@siklo/shared-schemas";

export const paymentSubmissionSchema = paymentSubmissionFormSchema;
export type PaymentSubmissionInput = PaymentSubmissionFormDTO;

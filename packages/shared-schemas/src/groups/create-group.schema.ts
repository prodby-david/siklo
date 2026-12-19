import { z } from "zod";
import { BILLING_CYCLES } from "../enums/billing-cycle.js";
import { PAYOUT_SEQUENCES } from "../enums/payout-sequence.js";
import { PAYMENT_METHODS } from "../enums/payment-method.js";
import { GROUP_RULE_LIMITS } from "../constants/subscription-plan.constants.js";

export const createGroupBaseSchema = z.object({
  name: z
    .string({ message: "Group name is required" })
    .trim()
    .min(3, "Group name must be at least 3 characters long")
    .max(50, "Group name cannot exceed 50 characters"),
  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),
  contributionAmount: z.coerce
    .number({ message: "Contribution amount is required" })
    .int("Contribution amount must be a whole number")
    .min(50, "Contribution amount must be at least ₱50")
    .max(10000, "Contribution amount cannot exceed ₱10,000"),
  cycleDuration: z.coerce
    .number({ message: "Cycle duration is required" })
    .int("Cycle duration must be a whole number")
    .min(1, "Cycle duration must be at least 1 cycle")
    .max(
      GROUP_RULE_LIMITS.maxCyclesPerGroup,
      `Cycle duration cannot exceed ${GROUP_RULE_LIMITS.maxCyclesPerGroup} cycles`,
    ),
  billingCycle: z.enum(BILLING_CYCLES, {
    message: "Please select a valid billing cycle",
  }),
  payoutSequence: z.enum(PAYOUT_SEQUENCES, {
    message: "Please select a valid payout sequence",
  }),
  maxMembers: z.coerce
    .number({ message: "Member capacity is required" })
    .int("Member capacity must be a whole number")
    .min(
      GROUP_RULE_LIMITS.minMembersPerGroup,
      `Member capacity must be at least ${GROUP_RULE_LIMITS.minMembersPerGroup} members`,
    )
    .max(50, "Member capacity cannot exceed 50 members"),
  allowedPaymentMethods: z
    .array(z.enum(PAYMENT_METHODS), {
      message: "Please select valid payment methods",
    })
    .min(1, "Please select at least 1 allowed payment method for members")
    .max(
      PAYMENT_METHODS.length,
      `You can select at most ${PAYMENT_METHODS.length} payment methods`,
    )
    .transform((methods) => Array.from(new Set(methods)))
    .default(["CASH"]),
  paymentDetails: z
    .string()
    .trim()
    .max(500, "Payment details cannot exceed 500 characters")
    .optional(),
  gracePeriodDays: z.coerce
    .number()
    .int("Grace period must be a whole number")
    .min(0, "Grace period cannot be negative")
    .max(7, "Grace period is capped at 7 days maximum")
    .default(0),
  latePenaltyAmount: z.coerce
    .number()
    .int("Late penalty rate must be a whole percentage number (e.g. 5%)")
    .min(0, "Daily penalty rate cannot be negative")
    .max(10, "Daily penalty rate is capped at 10% per day maximum")
    .default(0),
  isOrganizerParticipating: z.boolean().default(true),
  organizerFeeAmount: z.coerce
    .number()
    .int("Organizer fee must be a whole integer amount")
    .min(0, "Organizer fee cannot be negative")
    .max(1000, "Organizer fee cannot exceed ₱1,000")
    .default(0),
});

function validateOrganizerFee(
  data: { isOrganizerParticipating: boolean; organizerFeeAmount: number },
  ctx: z.RefinementCtx,
) {
  if (data.isOrganizerParticipating && (data.organizerFeeAmount || 0) > 0) {
    ctx.addIssue({
      code: "custom",
      message: "Participating organizers cannot charge a one-time fee",
      path: ["organizerFeeAmount"],
    });
  }
  if (
    !data.isOrganizerParticipating &&
    (!data.organizerFeeAmount || data.organizerFeeAmount <= 0)
  ) {
    ctx.addIssue({
      code: "custom",
      message:
        "Organizer fee is required when you do not participate in the cycle",
      path: ["organizerFeeAmount"],
    });
  }
}

export const createGroupSchema =
  createGroupBaseSchema.superRefine(validateOrganizerFee);

export type CreateGroupDTO = z.infer<typeof createGroupSchema>;

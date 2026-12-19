import {
  SUBSCRIPTION_PLAN_LABELS,
  SUBSCRIPTION_PLAN_LIMITS,
  type SubscriptionPlanKey,
} from "@siklo/shared-schemas";
import type { SubscriptionPlanCatalogItem } from "@/shared/types/subscription-plan.types";

export const SUBSCRIPTION_PLAN_CATALOG: Record<
  SubscriptionPlanKey,
  SubscriptionPlanCatalogItem
> = {
  FREE: {
    key: "FREE",
    name: SUBSCRIPTION_PLAN_LABELS.FREE,
    monthlyPrice: 0,
    yearlyPrice: 0,
    isComingSoon: false,
    badgeText: "Active Now",
    limits: SUBSCRIPTION_PLAN_LIMITS.FREE,
  },
  PRO: {
    key: "PRO",
    name: SUBSCRIPTION_PLAN_LABELS.PRO,
    monthlyPrice: 99,
    yearlyPrice: 79,
    isComingSoon: true,
    badgeText: "Coming Soon",
    limits: SUBSCRIPTION_PLAN_LIMITS.PRO,
  },
  PREMIUM: {
    key: "PREMIUM",
    name: SUBSCRIPTION_PLAN_LABELS.PREMIUM,
    monthlyPrice: 199,
    yearlyPrice: 159,
    isComingSoon: true,
    badgeText: "Coming Soon",
    limits: SUBSCRIPTION_PLAN_LIMITS.PREMIUM,
  },
};

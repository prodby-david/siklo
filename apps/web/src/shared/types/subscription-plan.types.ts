import type {
  SUBSCRIPTION_PLAN_LIMITS,
  SubscriptionPlanKey,
} from "@siklo/shared-schemas";

export interface SubscriptionPlanCatalogItem {
  key: SubscriptionPlanKey;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  isComingSoon: boolean;
  badgeText: string;
  limits: (typeof SUBSCRIPTION_PLAN_LIMITS)[SubscriptionPlanKey];
}

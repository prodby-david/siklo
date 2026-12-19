import {
  SUBSCRIPTION_PLAN_LABELS,
  SUBSCRIPTION_PLAN_LIMITS,
  resolveSubscriptionPlanKey,
  type SubscriptionPlanKey,
} from "@siklo/shared-schemas";

export function getPlanDisplayLabel(plan?: string | null): string {
  return SUBSCRIPTION_PLAN_LABELS[resolveSubscriptionPlanKey(plan)];
}

export function formatPlanGroupLimit(planKey: SubscriptionPlanKey): string {
  const limit = SUBSCRIPTION_PLAN_LIMITS[planKey].maxActiveOwnedGroups;
  if (limit === null) {
    return "Unlimited";
  }
  if (limit === 1) {
    return "1 Group";
  }
  return `Up to ${limit} Groups`;
}

export function formatPlanMemberLimit(planKey: SubscriptionPlanKey): string {
  return `Up to ${SUBSCRIPTION_PLAN_LIMITS[planKey].maxMembersPerGroup} Members`;
}

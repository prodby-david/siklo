export const SUBSCRIPTION_PLAN_LIMITS = {
  FREE: {
    maxActiveOwnedGroups: 1,
    maxMembersPerGroup: 10,
  },
  PRO: {
    maxActiveOwnedGroups: 5,
    maxMembersPerGroup: 25,
  },
  PREMIUM: {
    maxActiveOwnedGroups: null,
    maxMembersPerGroup: 50,
  },
} as const;

export type SubscriptionPlanKey = keyof typeof SUBSCRIPTION_PLAN_LIMITS;

export const SUBSCRIPTION_PLAN_LABELS: Record<SubscriptionPlanKey, string> = {
  FREE: "Starter",
  PRO: "Pro",
  PREMIUM: "Premium",
};

export const GROUP_RULE_LIMITS = {
  minMembersPerGroup: 3,
  maxCyclesPerGroup: 10,
  maxActiveJoinedGroupsPerUser: 3,
} as const;

export function resolveSubscriptionPlanKey(
  plan?: string | null,
): SubscriptionPlanKey {
  if (
    plan &&
    Object.prototype.hasOwnProperty.call(SUBSCRIPTION_PLAN_LIMITS, plan)
  ) {
    return plan as SubscriptionPlanKey;
  }
  return "FREE";
}

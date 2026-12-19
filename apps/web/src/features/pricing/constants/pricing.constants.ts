import { GROUP_RULE_LIMITS } from "@siklo/shared-schemas";
import { SUBSCRIPTION_PLAN_CATALOG } from "@/shared/constants/subscription-plan.constants";
import {
  formatPlanGroupLimit,
  formatPlanMemberLimit,
} from "@/shared/utils/subscriptionPlan.utils";
import type { ComparisonCategory, PricingPlan } from "../types/pricing.types";

const FREE_PLAN = SUBSCRIPTION_PLAN_CATALOG.FREE;
const PRO_PLAN = SUBSCRIPTION_PLAN_CATALOG.PRO;
const PREMIUM_PLAN = SUBSCRIPTION_PLAN_CATALOG.PREMIUM;

const ACTIVE_JOINED_GROUPS_LIMIT = `Up to ${GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser} Groups`;
const ROTATION_CYCLES_LIMIT = `1–${GROUP_RULE_LIMITS.maxCyclesPerGroup} Cycles`;

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: `${FREE_PLAN.name} Plan`,
    description:
      "Great for families, friends, or coworkers running their first Paluwagan savings circle.",
    monthlyPrice: FREE_PLAN.monthlyPrice,
    yearlyPrice: FREE_PLAN.yearlyPrice,
    badgeText: FREE_PLAN.badgeText,
    isPopular: false,
    isComingSoon: FREE_PLAN.isComingSoon,
    ctaText: "Start Free",
    ctaHref: "/signup",
    features: [
      {
        text: `${FREE_PLAN.limits.maxActiveOwnedGroups} Active Owned Group`,
        included: true,
      },
      {
        text: `${formatPlanMemberLimit("FREE")} per Group (min ${GROUP_RULE_LIMITS.minMembersPerGroup})`,
        included: true,
      },
      {
        text: `1–${GROUP_RULE_LIMITS.maxCyclesPerGroup} Rotation Cycles per Group`,
        included: true,
      },
      {
        text: `Up to ${GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser} Active Joined Groups`,
        included: true,
      },
      {
        text: "All 3 Turn Modes (First-Come, Draw Lots, Free Choice)",
        included: true,
      },
      {
        text: "4-Stage Payment & Payout Verification",
        included: true,
      },
      {
        text: "E-Wallets, Bank Transfer & Cash",
        included: true,
      },
      {
        text: "Announcements & Real-Time In-App Alerts",
        included: true,
      },
      {
        text: "Multi-Group Savings Dashboard",
        included: true,
      },
      {
        text: "Standard Email Support",
        included: true,
      },
      {
        text: "Exportable Cycle Reports",
        included: false,
      },
      {
        text: "Siklo AI Assistant",
        included: false,
      },
    ],
  },
  {
    id: "pro",
    name: `${PRO_PLAN.name} Plan`,
    description:
      "Planned for active organizers running multiple savings circles and larger groups.",
    monthlyPrice: PRO_PLAN.monthlyPrice,
    yearlyPrice: PRO_PLAN.yearlyPrice,
    badgeText: PRO_PLAN.badgeText,
    isPopular: false,
    isComingSoon: PRO_PLAN.isComingSoon,
    ctaText: "Coming Soon",
    features: [
      {
        text: `Up to ${PRO_PLAN.limits.maxActiveOwnedGroups} Active Owned Groups`,
        included: true,
      },
      {
        text: `${formatPlanMemberLimit("PRO")} per Group (min ${GROUP_RULE_LIMITS.minMembersPerGroup})`,
        included: true,
      },
      {
        text: "All Starter Core Ledger Features",
        included: true,
      },
      {
        text: "Exportable Cycle Reports",
        included: true,
        isPlanned: true,
      },
      {
        text: "Standard Email Support",
        included: true,
      },
      {
        text: "Siklo AI Assistant",
        included: false,
      },
    ],
  },
  {
    id: "premium",
    name: `${PREMIUM_PLAN.name} Plan`,
    description:
      "Planned for community leaders, large cooperatives, and high-volume circles.",
    monthlyPrice: PREMIUM_PLAN.monthlyPrice,
    yearlyPrice: PREMIUM_PLAN.yearlyPrice,
    badgeText: PREMIUM_PLAN.badgeText,
    isPopular: false,
    isComingSoon: PREMIUM_PLAN.isComingSoon,
    ctaText: "Coming Soon",
    features: [
      {
        text: `${formatPlanGroupLimit("PREMIUM")} Active Owned Groups`,
        included: true,
      },
      {
        text: `${formatPlanMemberLimit("PREMIUM")} per Group (min ${GROUP_RULE_LIMITS.minMembersPerGroup})`,
        included: true,
      },
      {
        text: "All Pro Capacity & Core Ledger Features",
        included: true,
      },
      {
        text: "Exportable Cycle Reports",
        included: true,
        isPlanned: true,
      },
      {
        text: "Siklo AI Assistant",
        included: true,
        isPlanned: true,
      },
      {
        text: "Standard Email Support",
        included: true,
      },
    ],
  },
];

export const PRICING_FAQS = [
  {
    question: "How does Siklo pricing work?",
    answer: `Siklo is free to use today on the ${FREE_PLAN.name} plan (${FREE_PLAN.limits.maxActiveOwnedGroups} active owned group, up to ${FREE_PLAN.limits.maxMembersPerGroup} members per group, and up to ${GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser} active joined groups per member) with 0% platform transaction cuts. ${PRO_PLAN.name} (₱${PRO_PLAN.monthlyPrice}/mo for up to ${PRO_PLAN.limits.maxActiveOwnedGroups} owned groups and ${PRO_PLAN.limits.maxMembersPerGroup} members) and ${PREMIUM_PLAN.name} (₱${PREMIUM_PLAN.monthlyPrice}/mo for unlimited owned groups and up to ${PREMIUM_PLAN.limits.maxMembersPerGroup} members) are currently coming soon.`,
  },
  {
    question: "When will Pro and Premium plans be available?",
    answer: `${PRO_PLAN.name} and ${PREMIUM_PLAN.name} subscriptions are marked Coming Soon, and billing is not active yet. Every account today runs on the free ${FREE_PLAN.name} tier with full core ledger tracking and Standard Email support at support@siklo.ph.`,
  },
  {
    question: "Are there any hidden payout fees?",
    answer:
      "No. Siklo never holds your funds and charges a 0% platform cut on payout pools. If a non-participating organizer sets an optional one-time organizer fee during group setup, it is disclosed upfront before members join or pay.",
  },
  {
    question: "Which plan includes Siklo AI Assistant?",
    answer: `Siklo AI Assistant is a planned feature reserved for the upcoming ${PREMIUM_PLAN.name} tier to help with guided Paluwagan group setup, turn-mode and rule explanations, and contribution and payout math estimates.`,
  },
];

export const PRICING_COMPARISON_DATA: ComparisonCategory[] = [
  {
    category: "Capacity & Scale",
    features: [
      {
        name: "Active Owned Groups",
        starter: formatPlanGroupLimit("FREE"),
        pro: formatPlanGroupLimit("PRO"),
        premium: formatPlanGroupLimit("PREMIUM"),
      },
      {
        name: "Max Members per Group",
        starter: formatPlanMemberLimit("FREE"),
        pro: formatPlanMemberLimit("PRO"),
        premium: formatPlanMemberLimit("PREMIUM"),
      },
      {
        name: "Active Joined Groups",
        starter: ACTIVE_JOINED_GROUPS_LIMIT,
        pro: ACTIVE_JOINED_GROUPS_LIMIT,
        premium: ACTIVE_JOINED_GROUPS_LIMIT,
      },
      {
        name: "Rotation Cycles per Group",
        starter: ROTATION_CYCLES_LIMIT,
        pro: ROTATION_CYCLES_LIMIT,
        premium: ROTATION_CYCLES_LIMIT,
      },
    ],
  },
  {
    category: "Core Ledger & Workflow",
    features: [
      {
        name: "Automated Turn Schedule Math",
        starter: true,
        pro: true,
        premium: true,
      },
      {
        name: "3 Turn Modes (First-Come, Draw Lots, Free Choice)",
        starter: true,
        pro: true,
        premium: true,
      },
      {
        name: "4-Stage Payment & Payout Verification",
        starter: true,
        pro: true,
        premium: true,
      },
      {
        name: "E-Wallets, Bank Transfer & Cash",
        starter: true,
        pro: true,
        premium: true,
      },
      {
        name: "Grace Period, Late Penalty & Organizer Fee Rules",
        starter: true,
        pro: true,
        premium: true,
      },
      {
        name: "Announcements, Activity Logs & Real-Time In-App Alerts",
        starter: true,
        pro: true,
        premium: true,
      },
      {
        name: "Multi-Group Savings Dashboard",
        starter: true,
        pro: true,
        premium: true,
      },
    ],
  },
  {
    category: "Planned Expansion & Support",
    features: [
      {
        name: "Exportable Cycle Reports",
        starter: false,
        pro: "PLANNED",
        premium: "PLANNED",
      },
      {
        name: "Siklo AI Assistant",
        starter: false,
        pro: false,
        premium: "PLANNED",
      },
      {
        name: "Support",
        starter: "Standard Email",
        pro: "Standard Email",
        premium: "Standard Email",
      },
    ],
  },
];

import {
  AboutItem,
  TrustItem,
  CoreValueItem,
  PaluwaganTermItem,
  SafetyStandardItem,
} from "../types/about.types";

export const defaultAboutItems: AboutItem[] = [
  {
    id: "1",
    title: "No More Notebooks",
    description:
      "Everything is saved online. You don't need to write payments down in notebooks or paper slips that can get lost.",
  },
  {
    id: "2",
    title: "Know Your Turn",
    description:
      "Everyone has a turn number. You know exactly when it is your turn to receive the group money, with no confusion.",
  },
  {
    id: "3",
    title: "Honest & Clear",
    description:
      "All members see the same payment list. It builds trust and avoids any disagreements or misunderstandings.",
  },
];

export const trustItems: TrustItem[] = [
  {
    id: "visibility",
    title: "100% Shared Visibility",
    description:
      "Every member shares live ledger visibility into payment proofs, organizer verifications, and beneficiary payout confirmations, removing hidden records.",
  },
  {
    id: "math",
    title: "Zero Math Errors",
    description:
      "Siklo automatically computes payout pots and increments turns. No calculator needed, no mistakes made.",
  },
  {
    id: "philippine",
    title: "Philippine-Centric Setup",
    description:
      "Built tailored for Pinoy savings culture, honoring turns, digital receipts, and community contributions.",
  },
  {
    id: "no-fees",
    title: "No Middleman Fees",
    description:
      "Siklo never holds money and charges zero platform cuts on payout pools. Start free on the Starter plan, with any optional one-time fee set by a non-participating organizer disclosed upfront before joining.",
  },
  {
    id: "private-access",
    title: "Private Invite Access",
    description:
      "Every savings circle is strictly private. Members join securely through unique 12-character invite codes or direct email invites, keeping your group records confidential.",
  },
];

export const coreValues: CoreValueItem[] = [
  {
    id: "transparency",
    title: "Radical Transparency",
    description:
      "Every payment log and turn schedule is visible to all group members, eliminating secret records or misunderstandings.",
    highlightText: "100% Open Ledger",
    iconName: "Eye",
  },
  {
    id: "equity",
    title: "Automated Equity",
    description:
      "Turn order math, payout totals, and payment deadlines are calculated automatically so everyone gets treated fairly.",
    highlightText: "Zero Bias Math",
    iconName: "RotateCw",
  },
  {
    id: "security",
    title: "Community Protection",
    description:
      "Built specifically to preserve trust in Filipino saving circles without holding your money or taking platform cuts.",
    highlightText: "Zero Platform Cuts",
    iconName: "ShieldCheck",
  },
];

export const paluwaganTermsList: PaluwaganTermItem[] = [
  {
    id: "cycle",
    term: "Cycle",
    simpleTitle: "Full Group Rotation",
    badge: "Full Rotation",
    iconName: "RotateCcw",
    description:
      "One full cycle means every single person in the group has received their payout once. If a group has 2 cycles, the rotation repeats so everyone gets paid twice.",
    example: "5 members with 2 cycles will run 10 turns in total.",
  },
  {
    id: "turn",
    term: "Turn / Round",
    simpleTitle: "One Payout Period",
    badge: "Active Turn",
    iconName: "Clock",
    description:
      "The specific period where all members chip in their share of money for one scheduled member.",
    example: "In Turn 1, everyone pays so Member 1 gets the total money.",
  },
  {
    id: "pool",
    term: "Payout Pool",
    simpleTitle: "Total Money Collected",
    badge: "Combined Pool",
    iconName: "PhilippinePeso",
    description:
      "The total amount of money collected by the group organizer outside Siklo from all members for that turn and distributed directly to the scheduled beneficiary.",
    example: "₱1,000 from 5 members makes a ₱5,000 payout pool.",
  },
  {
    id: "billing",
    term: "Billing Cycle",
    simpleTitle: "How Often You Pay",
    badge: "Payment Frequency",
    iconName: "CalendarDays",
    description:
      "How often members need to send their payments. This can be daily, weekly, every 15 days (bi-monthly), monthly, or quarterly.",
    example: "If weekly, members pay once every week.",
  },
  {
    id: "beneficiary",
    term: "Beneficiary",
    simpleTitle: "Member Getting Paid",
    badge: "Recipient",
    iconName: "UserCheck",
    description:
      "The member assigned to receive the full pooled payout for the active turn, who confirms receipt as Payout Confirmed in Siklo to seal the turn.",
    example: "If you have Slot #3, you are the beneficiary on Turn #3.",
  },
  {
    id: "organizer",
    term: "Organizer",
    simpleTitle: "Group Leader / Admin",
    badge: "Circle Leader",
    iconName: "Crown",
    description:
      "The trusted person who creates the group, verifies members' payment receipts as Payment Verified, and distributes and logs the pooled payout to each recipient as Payout Recorded.",
    example:
      "The organizer verifies proofs and records disbursements on the shared ledger.",
  },
];

export const safetyStandards: SafetyStandardItem[] = [
  {
    id: "non-custodial-flow",
    title: "Non-Custodial Organizer-Mediated Flow",
    description:
      "Siklo never holds, receives, or transfers money. Members transfer contributions directly to the group organizer outside Siklo via GCash, Maya, bank transfer, or cash, and once verified, the organizer distributes the pooled payout directly to the beneficiary.",
  },
  {
    id: "activity-log",
    title: "Real-Time Activity Log",
    description:
      "Every Payment Submitted, Payment Verified, Payout Recorded, Payout Confirmed, and group announcement generates a timestamped entry in the activity feed so every circle member sees the exact same record history.",
  },
  {
    id: "cycle-governance",
    title: "Locked Turn Governance & Clear Roles",
    description:
      "Once a Paluwagan cycle starts, turn positions and payout dates are locked to prevent arbitrary changes. Clear responsibilities separate organizer duties (verifying proofs, recording payouts, posting announcements) from member duties (submitting proofs, confirming payout receipt, viewing the shared ledger).",
  },
];

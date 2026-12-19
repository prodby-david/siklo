import {
  UserPlus,
  ClipboardCheck,
  Coins,
  KeyRound,
  CreditCard,
  HandCoins,
} from "lucide-react";
import type { BestPracticeItem, HowItWorksStep } from "../types/howitworks.types";

export const organizerSteps: HowItWorksStep[] = [
  {
    stepNumber: 1,
    title: "Set Up Your Paluwagan Group",
    description:
      "Define your group name, contribution amount, billing frequency (Daily, Weekly, Every 15 Days, Monthly, or Quarterly), member capacity, optional grace period or late penalty, and turn mode.",
    icon: UserPlus,
  },
  {
    stepNumber: 2,
    title: "Verify Submitted Contributions",
    description:
      "Review member Payment Submitted proofs sent via GCash, Maya, bank transfer, or cash and mark them Payment Verified—or reject with a reason so the member can resubmit.",
    icon: ClipboardCheck,
  },
  {
    stepNumber: 3,
    title: "Distribute & Record Payouts",
    description:
      "Once every round contribution is verified, transfer the pooled lump sum directly to the turn beneficiary outside Siklo and log transfer proof as Payout Recorded. The turn closes and opens the next round once the beneficiary marks Payout Confirmed.",
    icon: Coins,
  },
];

export const memberSteps: HowItWorksStep[] = [
  {
    stepNumber: 1,
    title: "Join with Invite Code & Claim Slot",
    description:
      "Enter the group's 12-character invite code or accept a direct email invite, review the contribution schedule, and reserve or receive your rotation turn slot.",
    icon: KeyRound,
  },
  {
    stepNumber: 2,
    title: "Pay Organizer & Submit Proof",
    description:
      "Transfer your contribution directly to the organizer outside Siklo and upload your reference number and receipt (Payment Submitted), then track when the organizer marks it Payment Verified.",
    icon: CreditCard,
  },
  {
    stepNumber: 3,
    title: "Receive & Confirm Payout",
    description:
      "When your turn arrives and the organizer transfers your lump sum (Payout Recorded), verify the funds and mark Payout Confirmed on the shared ledger.",
    icon: HandCoins,
  },
];

export const bestPractices: BestPracticeItem[] = [
  {
    id: "1",
    stepNumber: 1,
    title: "Choose a Trusted Organizer",
    description:
      "Since Siklo maintains the shared ledger while the organizer collects contributions and distributes payouts outside Siklo, choose an organizer who is trustworthy, accessible, and organized.",
  },
  {
    id: "2",
    stepNumber: 2,
    title: "Agree on Late Fees Early",
    description:
      "Late payments delay everyone's payouts. Setting a clear grace period and daily late penalty upfront encourages members to contribute on time.",
  },
  {
    id: "3",
    stepNumber: 3,
    title: "Maintain Consistent Schedules",
    description:
      "Agree on contribution cutoffs and payout dates upfront so every member knows when each turn opens and closes.",
  },
  {
    id: "4",
    stepNumber: 4,
    title: "Use Clear Payment Channels",
    description:
      "Standardize GCash, Maya, bank transfer, or cash rules and remind members to upload their reference numbers and receipt proofs right after paying the organizer.",
  },
];

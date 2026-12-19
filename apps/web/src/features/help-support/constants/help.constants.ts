import { GROUP_RULE_LIMITS } from "@siklo/shared-schemas";
import { BookOpen, Coins, ShieldAlert, Users } from "lucide-react";
import {
  formatPlanGroupLimit,
  formatPlanMemberLimit,
  getPlanDisplayLabel,
} from "@/shared/utils/subscriptionPlan.utils";
import type { HelpCategory } from "../types/help.types";

export const SUPPORT_CONTACT_INFO = {
  email: "support@siklo.ph",
  serviceHours: "Monday to Saturday, 8:00 AM to 8:00 PM (PST)",
  averageResponseTime:
    "Typically within 2 to 4 hours during Philippine business hours",
} as const;

export const helpCategories: HelpCategory[] = [
  {
    id: "getting-started",
    name: "Getting Started",
    icon: BookOpen,
    items: [
      {
        id: "what-is-siklo",
        question: "What is Siklo?",
        answer:
          "Siklo is a non-custodial digital ledger and tracking tool designed for Paluwagan (rotating savings and credit community groups) in the Philippines. It keeps turns, contribution proofs, verifications, and payout confirmations transparent without holding funds.",
      },
      {
        id: "what-is-paluwagan",
        question: "What is a Paluwagan and how does it work?",
        answer:
          "Paluwagan is a traditional peer-to-peer savings group popular in the Philippines. Members contribute a fixed amount regularly (daily, weekly, every 15 days, monthly, or quarterly) to the group organizer outside Siklo, and the pooled lump sum is distributed to one beneficiary each turn until everyone has received their payout.",
      },
      {
        id: "how-siklo-helps",
        question: "How does Siklo help run a Paluwagan?",
        answer:
          "Siklo acts as a transparent digital notebook. Instead of writing payments down on loose papers or private spreadsheets, Siklo keeps the turn list, payment tracking, and next payout dates in a clear, shared web app that all members can view.",
      },
      {
        id: "how-to-create-group",
        question: "How do I create a Paluwagan group on Siklo?",
        answer:
          "Once signed in, click the 'Create Group' button from your dashboard or Groups page. Enter your group name, contribution amount, billing schedule (Daily, Weekly, Every 15 Days, Monthly, or Quarterly), turn mode, member capacity, and optional grace period or late penalty rules.",
      },
      {
        id: "is-siklo-free",
        question: "Is Siklo free to use?",
        answer: `Yes, the ${getPlanDisplayLabel("FREE")} plan is free to use for managing ${formatPlanGroupLimit("FREE").toLowerCase()} with ${formatPlanMemberLimit("FREE").toLowerCase()}, with zero platform cuts on payout pools.`,
      },
    ],
  },
  {
    id: "group-management",
    name: "Group Management",
    icon: Users,
    items: [
      {
        id: "who-can-edit-records",
        question: "Who can edit the group records?",
        answer:
          "Only the group organizer can configure group rules before starting, verify or reject submitted contribution proofs, log payout disbursements (Payout Recorded), and post group announcements. Members submit their own contribution proofs (Payment Submitted), confirm payout receipt on their turn (Payout Confirmed), and share live visibility into the rotation schedule and activity log.",
      },
      {
        id: "change-payout-order",
        question: "Can I change the payout order after starting a cycle?",
        answer:
          "No. Once your savings group starts, the turn order is locked so no one can change turns or cut in line. This protects everyone's contributions and keeps the whole circle fair and honest.",
      },
      {
        id: "add-or-remove-members",
        question: "How do I add or remove members?",
        answer:
          "Share your group's 12-character invite code so members can open the Groups page and click 'Join Group', or send a direct invite to a registered user's email so they can accept it on their Invites page. Organizers can also remove members before the savings cycle starts.",
        actionHint:
          "Invite codes are unique to each unstarted circle and should only be shared with trusted participants.",
      },
      {
        id: "circle-member-limits",
        question: "How many members can save together in a single cycle?",
        answer: `Every circle requires at least ${GROUP_RULE_LIMITS.minMembersPerGroup} members before starting, supports 1 to ${GROUP_RULE_LIMITS.maxCyclesPerGroup} cycles per group, and lets each user join up to ${GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser} active groups at once. On the active free ${getPlanDisplayLabel("FREE")} plan, you can own ${formatPlanGroupLimit("FREE").toLowerCase()} with ${formatPlanMemberLimit("FREE").toLowerCase()}. Upcoming ${getPlanDisplayLabel("PRO")} (${formatPlanGroupLimit("PRO").toLowerCase()}, ${formatPlanMemberLimit("PRO").toLowerCase()}) and ${getPlanDisplayLabel("PREMIUM")} (${formatPlanGroupLimit("PREMIUM").toLowerCase()} owned groups, ${formatPlanMemberLimit("PREMIUM").toLowerCase()}) plans will expand capacity further.`,
        actionHint:
          "Circles stop accepting new members once the configured member capacity is reached or the cycle starts.",
      },
      {
        id: "pause-or-stop-cycle",
        question: "Can we pause or stop a cycle once it starts?",
        answer:
          "No. To make sure everyone receives their scheduled payout on time without delay, active cycles cannot be paused. The group moves forward turn by turn until every member receives their payout.",
      },
      {
        id: "coordinate-receipts",
        question: "How do members coordinate payment receipts?",
        answer:
          "Siklo records contribution submissions, reference numbers, and organizer verification timestamps in the shared activity feed so members can reconcile their GCash, Maya, bank transfer, or cash payments.",
      },
    ],
  },
  {
    id: "payouts",
    name: "Payouts & Contributions",
    icon: Coins,
    items: [
      {
        id: "financial-transactions-on-siklo",
        question: "Is there any financial transaction processed on Siklo?",
        answer:
          "No. Siklo never holds, receives, or transfers money. Members transfer their contributions directly to the group organizer outside Siklo via GCash, Maya, bank transfer, or cash, and the organizer distributes the pooled payout directly to each scheduled beneficiary outside Siklo. Siklo only tracks proofs, verifications, disbursements, and confirmations on the shared ledger.",
      },
      {
        id: "payment-verification-process",
        question: "How does payment verification work?",
        answer:
          "Transfer your contribution directly to your group organizer outside Siklo, then open your group's current round and submit your reference number and receipt image (Payment Submitted). The organizer verifies the funds received outside Siklo and marks your entry Payment Verified on the shared ledger—or rejects it with a reason so you can resubmit.",
        actionHint:
          "Make sure the reference number, amount, and date are clearly visible in your receipt screenshot.",
      },
      {
        id: "four-financial-statuses",
        question:
          "What is the difference between Payment Submitted, Payment Verified, Payout Recorded, and Payout Confirmed?",
        answer:
          "Payment Submitted (Pending Verification) means a member paid the organizer outside Siklo and uploaded their reference number and receipt, or a participating organizer recorded a self-declared contribution. Payment Verified (or Rejected) means the organizer confirmed the funds outside Siklo and approved the proof on the ledger—or rejected it with a reason so the member can resubmit. Payout Recorded (Disbursed) means all round contributions are verified and the organizer transferred the pooled lump sum directly to the beneficiary outside Siklo and logged transfer proof. Payout Confirmed (Received) means the beneficiary confirmed receipt in Siklo (with organizers self-confirming transparently on their own turn), sealing the turn and opening the next round.",
        actionHint:
          "Only Payout Confirmed seals the active turn and unlocks the next round.",
      },
      {
        id: "pending-payment-delay",
        question:
          "My payment was sent, but the status is still pending. What should I do?",
        answer:
          "Your group organizer manually reviews and confirms payment receipts to keep the ledger accurate. If your proof is rejected with a reason, upload a corrected receipt right away; otherwise, follow up directly with your group organizer if it has been pending for more than 24 hours.",
        actionHint:
          "Your uploaded receipt remains saved in the round records as proof while awaiting review.",
      },
      {
        id: "payout-turn-schedule",
        question: "How do I know when it is my turn to receive the group payout?",
        answer:
          "Open your group page to view the full rotation schedule and your assigned turn slot. Each turn displays the scheduled target date and beneficiary status.",
        actionHint:
          "Turn slots are locked once the organizer starts the savings cycle.",
      },
      {
        id: "where-payout-is-sent",
        question: "Where will my payout money be sent?",
        answer:
          "Payouts are sent directly by your group organizer outside Siklo to the GCash, Maya, or bank account you saved in Settings under Payment Accounts (or handed over in cash if agreed). Keep your payout details up to date before your turn arrives.",
        actionHint:
          "Double-check your saved account number and account name in Settings > Payment Accounts.",
      },
      {
        id: "late-payments-and-defaults",
        question: "What happens if a member pays late or defaults?",
        answer:
          "Siklo calculates overdue penalties according to the group's grace period and daily penalty rules and highlights pending or late payments in the ledger. Because Siklo does not hold funds, resolving defaults remains with the group and organizer.",
      },
      {
        id: "siklo-commission-fees",
        question: "Does Siklo take any commission or fee from payouts?",
        answer:
          "No, Siklo never touches your funds or charges platform cuts on payouts. If a non-participating organizer configures a one-time organizer fee during group setup, it is transparently shown upfront on the first contribution.",
      },
    ],
  },
  {
    id: "security",
    name: "Security & Accounts",
    icon: ShieldAlert,
    items: [
      {
        id: "data-security",
        question: "Is my personal data secure on Siklo?",
        answer:
          "Yes. We protect your account details with authenticated session checks and limit group ledger visibility strictly to members of each specific circle.",
      },
      {
        id: "account-deletion",
        question: "How do I delete my account?",
        answer: `To request account deletion, email ${SUPPORT_CONTACT_INFO.email} from your registered email address. Upon deletion, your personal details will be anonymized while group ledger histories may be preserved for transparency to other group members.`,
      },
      {
        id: "private-group-access",
        question: "Can anyone join my Paluwagan group?",
        answer:
          "No. Your Paluwagan group is private. Only users invited directly by email or joining with your group's 12-character invite code before the cycle starts can enter the ledger.",
      },
      {
        id: "update-profile-and-payout-details",
        question: "How do I update my name, email, or GCash number?",
        answer:
          "Open Settings from the dashboard sidebar. You can edit your name, email, and contact number in the Profile tab, and update your GCash, Maya, or bank payout details in the Payment Accounts tab.",
        actionHint:
          "Updated payment account details take effect immediately for upcoming payouts.",
      },
      {
        id: "security-credentials-reminder",
        question: "Does Siklo ever ask for my MPIN, OTP, or password?",
        answer:
          "No. Siklo staff, organizers, and support will never ask for your MPIN, one-time passwords (OTP), or account passwords. Keep these credentials private at all times.",
        actionHint: "Never share confidential banking PINs or OTPs with anyone.",
      },
    ],
  },
];

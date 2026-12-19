import { FeatureItem } from "../types/features.types";

export const defaultFeatures: FeatureItem[] = [
  {
    id: "rotation",
    title: "Automated Turn Scheduling",
    subtitle: "Smart Schedule Engine",
    description:
      "Computes turn target dates across 1–10 cycles (Daily, Weekly, Every 15 Days, Monthly, or Quarterly) once the organizer starts the cycle.",
    iconName: "RotateCcw",
    category: "rotation",
    highlightBadge: "Core Feature",
  },
  {
    id: "ledger",
    title: "Shared Transparent Ledger",
    subtitle: "Live Circle Records",
    description:
      "Real-time contribution and payout tracking gives every member shared visibility into statuses, pool totals, and round progress.",
    iconName: "BookOpen",
    category: "transparency",
    highlightBadge: "Shared Visibility",
  },
  {
    id: "proof",
    title: "Contribution Proof & Organizer Verification",
    subtitle: "Receipt Proof Review",
    description:
      "Members pay the organizer outside Siklo and submit reference IDs with receipt screenshots (Payment Submitted); organizers mark contributions Payment Verified or reject with a reason for resubmission.",
    iconName: "FileCheck",
    category: "transparency",
    highlightBadge: "Steps 1 & 2",
  },
  {
    id: "payout-confirmation",
    title: "Two-Step Payout Confirmation",
    subtitle: "Disbursement & Receipt",
    description:
      "Once all round contributions are verified, the organizer sends the pooled payout outside Siklo and logs transfer proof (Payout Recorded); the beneficiary confirms receipt (Payout Confirmed) to seal the turn and open the next round.",
    iconName: "HandCoins",
    category: "transparency",
    highlightBadge: "Steps 3 & 4",
  },
  {
    id: "groups",
    title: "Private Groups, Invites & Rules",
    subtitle: "Group Setup",
    description:
      "Configure grace periods (0–7 days), daily late penalties (0–10%), participating or manager-only organizer mode with an optional one-time fee, and invite trusted members via 12-character codes or direct email invites.",
    iconName: "Users",
    category: "collaboration",
  },
  {
    id: "sequence",
    title: "3 Flexible Turn Modes",
    subtitle: "Turn Order Choices",
    description:
      "Choose First-Come, First-Served (Manual), Draw Lots (Randomized), or Free Choice (Self-Selected) before starting a cycle.",
    iconName: "Shuffle",
    category: "rotation",
  },
  {
    id: "activity-logs",
    title: "Real-Time Activity Logs",
    subtitle: "Shared Audit Feed",
    description:
      "Follow joins, payment submissions, verifications, rejections, payout records, confirmations, and cycle milestones synced live via WebSockets.",
    iconName: "History",
    category: "collaboration",
  },
  {
    id: "alerts",
    title: "Real-Time In-App Notifications",
    subtitle: "Event-Driven Updates",
    description:
      "Receive instant in-app alerts when a cycle starts, proofs are submitted, verified, or rejected, payouts are recorded or confirmed, or the next turn opens.",
    iconName: "Bell",
    category: "collaboration",
  },
  {
    id: "announcements",
    title: "Organizer Group Announcements",
    subtitle: "Circle Broadcasts",
    description:
      "Post important schedule reminders and circle updates directly into the shared activity log so every member sees them in one place.",
    iconName: "Megaphone",
    category: "collaboration",
  },
  {
    id: "dashboard",
    title: "Multi-Group Savings Dashboard",
    subtitle: "Live Progress Monitor",
    description:
      "Monitor next expected payouts, nearest unpaid contributions, active cycles, rotation agenda, and activity across all your groups.",
    iconName: "LayoutDashboard",
    category: "rotation",
  },
  {
    id: "wallets",
    title: "E-Wallet, Bank & Cash Tracking",
    subtitle: "Flexible Channels",
    description:
      "Save GCash, Maya, and bank payout details in Settings so organizers and recipients coordinate off-platform transfers cleanly with receipt proof.",
    iconName: "Wallet",
    category: "customization",
  },
  {
    id: "security",
    title: "Account Security & Theme Support",
    subtitle: "Profile & Preferences",
    description:
      "Update profile details, passwords, and payout accounts, and switch seamlessly between Light and Dark mode.",
    iconName: "ShieldCheck",
    category: "customization",
  },
];

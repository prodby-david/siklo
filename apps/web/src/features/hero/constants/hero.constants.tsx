import {
  FileSpreadsheet,
  EyeOff,
  FileX,
  BellOff,
  CalendarX,
  Banknote,
  MessageSquareOff,
  Zap,
  Eye,
  ShieldCheck,
  Tag,
  CalendarCheck,
  Wallet,
  MessageSquare,
  Scale,
  FileCheck,
} from "lucide-react";
import type { ComparisonItem, TrackerItem } from "../types/hero.types";

export const TRADITIONAL_DRAWBACKS: ComparisonItem[] = [
  {
    text: "Manual math errors in turn calculations",
    icon: <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-danger" />,
  },
  {
    text: "Zero real-time visibility for group members",
    icon: <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-danger" />,
  },
  {
    text: "Risk of lost, damaged, or altered paper pages",
    icon: <FileX className="mt-0.5 h-4 w-4 shrink-0 text-danger" />,
  },
  {
    text: "Awkward payment reminders & missing logs",
    icon: <BellOff className="mt-0.5 h-4 w-4 shrink-0 text-danger" />,
  },
  {
    text: "Disputed payout schedules & unclear turn sequence",
    icon: <CalendarX className="mt-0.5 h-4 w-4 shrink-0 text-danger" />,
  },
  {
    text: "Cash handling stress & untracked physical receipts",
    icon: <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-danger" />,
  },
  {
    text: "No central group communication or updates",
    icon: <MessageSquareOff className="mt-0.5 h-4 w-4 shrink-0 text-danger" />,
  },
];

export const SIKLO_ADVANTAGES: ComparisonItem[] = [
  {
    text: "100% automated turn schedule & lump sum payout math",
    icon: <Zap className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />,
  },
  {
    text: "Live shared ledger accessible to all members 24/7",
    icon: <Eye className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />,
  },
  {
    text: "Timestamped activity logs & uploaded receipt proof history",
    icon: <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />,
  },
  {
    text: "Clear 4-stage payment & payout verification statuses",
    icon: <Tag className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />,
  },
  {
    text: "Pre-calculated turn rotation & transparent payout calendar",
    icon: <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />,
  },
  {
    text: "Mobile wallet friendly & digital proof logs",
    icon: <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />,
  },
  {
    text: "Shared activity logs, group announcements & live in-app alerts",
    icon: <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />,
  },
];

export const TRACKER_ITEMS: TrackerItem[] = [
  {
    id: "shared-transparency",
    icon: Eye,
    label: "Shared Transparency",
    value: () => "100% Open Ledger",
  },
  {
    id: "fair-rotation",
    icon: Scale,
    label: "Fair Rotation",
    value: () => "Equal Turn Order",
  },
  {
    id: "payment-proof",
    icon: FileCheck,
    label: "Payment Proof",
    value: () => "Receipt Verified",
  },
];

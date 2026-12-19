import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export interface Member {
  id: string;
  name: string;
  avatar?: string;
  initials: string;
  status: "paid" | "current" | "pending";
  payoutTurn: number;
  contributionAmount: number;
}

export interface CycleStats {
  totalPool: number;
  activeMembersCount: number;
  nextPayoutAmount: number;
  nextPayoutDate: string;
}

export interface HeroProps {
  title?: ReactNode;
  subtitle?: string;
  primaryCtaText?: string;
  secondaryCtaText?: string;
  members?: Member[];
  stats?: CycleStats;
}

export interface ComparisonItem {
  text: string;
  icon: ReactNode;
}

export interface ComparisonCardProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  items: ComparisonItem[];
  variant: "drawback" | "advantage";
  direction: number;
  rotation: number;
}

export interface ShowcaseTurnCardProps {
  member: Member;
  isSelected: boolean;
  onSelect: (turn: number) => void;
}

export interface ShowcaseMemberDetailProps {
  member: Member;
  totalMembers?: number;
  totalPool?: number;
}

export interface TrackerItem {
  id: string;
  icon: LucideIcon;
  label: string;
  value: (stats: CycleStats) => string;
}

export interface FloatingTrackerVisualizerProps {
  members?: Member[];
  stats?: CycleStats;
}

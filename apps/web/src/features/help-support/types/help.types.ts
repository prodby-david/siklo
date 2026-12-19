import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type HelpCategoryId =
  | "getting-started"
  | "group-management"
  | "payouts"
  | "security";

export type HelpFaqItem = {
  id: string;
  question: string;
  answer: string;
  actionHint?: string;
};

export type HelpCategory = {
  id: HelpCategoryId;
  name: string;
  icon: LucideIcon;
  items: HelpFaqItem[];
};

export interface HelpToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export interface HelpFaqAccordionProps {
  items: HelpFaqItem[];
  emptyAction?: ReactNode;
}

export interface HelpCategorySelectorProps {
  categories: HelpCategory[];
  activeCategoryId: HelpCategoryId;
  onSelectCategory: (id: HelpCategoryId) => void;
}

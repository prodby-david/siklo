import { Search } from "lucide-react";
import type { HelpToolbarProps } from "../types/help.types";

export default function HelpToolbar({
  searchQuery,
  onSearchChange,
}: HelpToolbarProps) {
  return (
    <div className="mx-auto mb-10 w-full max-w-2xl">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-neutral-subtext" />
        <input
          type="text"
          aria-label="Search help questions"
          placeholder="Search for answers (e.g. payout, turn, ledger...)"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-sm border border-neutral-border bg-card py-3.5 pr-4 pl-12 text-sm text-foreground transition-colors placeholder:text-neutral-subtext focus:border-brand-accent focus:outline-none sm:text-base"
        />
      </div>
    </div>
  );
}

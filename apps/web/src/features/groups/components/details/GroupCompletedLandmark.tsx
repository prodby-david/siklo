import { Archive, CheckCircle2 } from "lucide-react";
import { CycleMilestoneSeal } from "@/shared/components/delight";

interface GroupCompletedLandmarkProps {
  groupName: string;
  cycleDuration: number;
  totalRounds: number;
  totalPayout: number;
}

export default function GroupCompletedLandmark({
  groupName,
  cycleDuration,
  totalRounds,
  totalPayout,
}: GroupCompletedLandmarkProps) {
  const totalDistributed = totalPayout * totalRounds;

  return (
    <section
      aria-label="Cycle completed landmark"
      className="flex flex-col gap-4 rounded-sm border border-success/35 bg-success-bg/65 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-success/30 bg-card text-success">
          <CycleMilestoneSeal size={26} tone="success" variant="complete" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="siklo-display text-base text-foreground sm:text-lg">
              Cycle Completed
            </h2>
            <span className="inline-flex items-center gap-1 rounded-sm border border-success/30 bg-card px-2 py-0.5 text-[11px] font-semibold text-success">
              <Archive className="h-3 w-3" />
              <span>Archived Ledger</span>
            </span>
          </div>
          <p className="text-xs leading-relaxed text-neutral-subtext">
            {groupName} completed all {cycleDuration}{" "}
            {cycleDuration === 1 ? "cycle" : "cycles"} ({totalRounds}{" "}
            {totalRounds === 1 ? "payout" : "payouts"} confirmed, ₱
            {totalDistributed.toLocaleString()} distributed). Contributions and
            announcements are now closed.
          </p>
        </div>
      </div>

      <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-sm bg-success px-3 py-1.5 text-xs font-bold text-brand-accent-foreground sm:self-center">
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>All Turns Settled</span>
      </span>
    </section>
  );
}

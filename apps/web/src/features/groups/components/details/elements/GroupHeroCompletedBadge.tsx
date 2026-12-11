import { CycleMilestoneSeal } from "@/shared/components/delight";

export default function GroupHeroCompletedBadge() {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center gap-2.5 text-surface-inverse-foreground">
        <CycleMilestoneSeal size={26} tone="teal" variant="complete" />
        <span className="siklo-display text-lg">Cycle Finished</span>
      </div>
      <span className="text-pretty text-xs leading-relaxed tracking-[0.005em] text-surface-inverse-muted">
        All rotations disbursed and confirmed on the circle ledger.
      </span>
    </div>
  );
}

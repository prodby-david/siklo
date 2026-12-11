import { Notebook } from "lucide-react";

export default function AboutStatusCard() {
  return (
    <div className="siklo-surface-anchor flex max-w-md flex-col rounded-sm p-6 shadow-elevated">
      <div className="mb-3 flex items-center gap-2.5 border-b border-surface-inverse-border pb-3.5 text-sm font-bold">
        <Notebook className="h-4 w-4 shrink-0 text-teal-400" />
        <span className="text-surface-inverse-foreground">Notebook Status</span>
      </div>

      <div className="divide-y divide-surface-inverse-border text-sm">
        <div className="flex items-center justify-between py-2.5">
          <span className="text-surface-inverse-muted">Record Keeping</span>
          <span className="font-semibold text-teal-400">Safe &amp; Saved</span>
        </div>

        <div className="flex items-center justify-between py-2.5">
          <span className="text-surface-inverse-muted">Payout Turns</span>
          <span className="font-semibold text-surface-inverse-foreground">
            Fixed &amp; Fair
          </span>
        </div>

        <div className="flex items-center justify-between pt-2.5">
          <span className="text-surface-inverse-muted">Group Rules</span>
          <span className="font-semibold text-surface-inverse-foreground">
            Clear to Everyone
          </span>
        </div>
      </div>
    </div>
  );
}

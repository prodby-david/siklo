import { CheckCircle2, Clock } from "lucide-react";

interface CycleStatusBadgeProps {
  hasStarted: boolean;
  isCycleDone: boolean;
}

export default function CycleStatusBadge({
  hasStarted,
  isCycleDone,
}: CycleStatusBadgeProps) {
  if (isCycleDone) {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-surface-sunken px-2 py-0.5 text-[11px] font-semibold text-neutral-subtext">
        <CheckCircle2 className="h-3 w-3 text-brand-accent" /> Completed
      </span>
    );
  }

  if (hasStarted) {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-success-bg/75 px-2 py-0.5 text-[11px] font-semibold text-success">
        <CheckCircle2 className="h-3 w-3" /> Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-sm bg-warning-bg/75 px-2 py-0.5 text-[11px] font-semibold text-warning">
      <Clock className="h-3 w-3" /> Pending
    </span>
  );
}

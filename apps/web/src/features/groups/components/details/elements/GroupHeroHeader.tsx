import { Pencil } from "lucide-react";
import type { GroupHeroHeaderProps } from "../../../types/group.types";

export default function GroupHeroHeader({
  name,
  description,
  billingLabel,
  hasStarted = false,
  isCycleDone = false,
  isOrganizer = false,
  onOpenEdit,
}: GroupHeroHeaderProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-sm px-3 py-1 text-xs font-extrabold ${
            isCycleDone
              ? "border border-success/35 bg-success-bg text-success"
              : hasStarted
              ? "bg-brand-accent text-brand-accent-foreground"
              : "border border-warning/35 bg-warning-bg text-warning"
          }`}
        >
          {isCycleDone ? "Cycle Complete" : hasStarted ? "Active Cycle" : "Unstarted"}
        </span>

        <span className="rounded-sm border border-surface-inverse-border bg-white/[0.08] px-3 py-1 text-xs font-semibold text-surface-inverse-foreground">
          {billingLabel}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="siklo-display text-balance text-2xl text-surface-inverse-foreground sm:text-3xl md:text-4xl">
            {name}
          </h1>
          {isOrganizer && !hasStarted && (
            <button
              type="button"
              onClick={onOpenEdit}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-surface-inverse-border bg-white/[0.08] px-3 py-1.5 text-xs font-semibold text-surface-inverse-foreground transition-colors duration-150 hover:bg-white/[0.16]"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
          )}
        </div>
        {description && (
          <p className="max-w-[62ch] text-pretty text-sm font-normal leading-relaxed tracking-[0.005em] text-surface-inverse-muted line-clamp-2">
            {description}
          </p>
        )}
      </div>
    </>
  );
}

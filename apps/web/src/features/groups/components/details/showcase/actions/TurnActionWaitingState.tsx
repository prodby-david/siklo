import type { TurnActionWaitingStateProps } from "@/features/groups/types/showcase.types";

const DEFAULT_CLASS_NAME =
  "flex w-full items-center justify-center gap-2 rounded-sm border border-neutral-border bg-surface-sunken px-3 py-3 text-xs font-bold text-neutral-subtext";

export default function TurnActionWaitingState({
  icon,
  message,
  className = DEFAULT_CLASS_NAME,
}: TurnActionWaitingStateProps) {
  return (
    <div className={className}>
      {icon}
      <span>{message}</span>
    </div>
  );
}

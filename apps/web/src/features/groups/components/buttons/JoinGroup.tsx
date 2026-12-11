import { LogIn } from "lucide-react";
import { JoinGroupProps } from "@/features/groups/types/group.types";

export default function JoinGroupButton({ onClick }: JoinGroupProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm border border-neutral-border bg-card px-4 text-xs font-semibold text-foreground transition-colors duration-150 hover:border-neutral-border-strong hover:bg-surface-sunken/60 active:scale-98"
    >
      <LogIn className="h-4 w-4 text-brand-accent" />
      <span>Join Group</span>
    </button>
  );
}

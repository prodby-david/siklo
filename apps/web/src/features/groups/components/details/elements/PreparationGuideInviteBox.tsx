import { CopyMicroButton } from "@/shared/components/delight";
import type { PreparationGuideInviteBoxProps } from "../../../types/group.types";

export default function PreparationGuideInviteBox({
  inviteCode,
  copied,
  onCopyInviteCode,
}: PreparationGuideInviteBoxProps) {
  return (
    <div className="flex flex-col items-start justify-between gap-3 rounded-sm border border-neutral-border bg-surface-sunken/70 px-4 py-3 sm:flex-row sm:items-center">
      <span className="text-xs font-bold text-foreground">
        Invite Code
      </span>

      <div className="flex w-full items-center gap-2 sm:w-auto">
        <code className="select-all rounded-sm border border-neutral-border bg-card px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-foreground siklo-tabular">
          {inviteCode}
        </code>
        <CopyMicroButton
          copied={copied}
          onCopy={onCopyInviteCode}
          variant="accent"
          size="sm"
          title="Copy Code"
          liveAnnouncement="Invite code copied to clipboard"
        />
      </div>
    </div>
  );
}

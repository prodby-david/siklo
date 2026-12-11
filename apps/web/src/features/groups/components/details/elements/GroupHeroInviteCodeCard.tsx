import { CopyMicroButton } from "@/shared/components/delight";
import { GroupHeroInviteCodeCardProps } from "@/features/groups/types/group.types";

export default function GroupHeroInviteCodeCard({
  inviteCode,
  copied,
  onCopyInviteCode,
}: GroupHeroInviteCodeCardProps) {
  if (!inviteCode) return null;

  return (
    <div className="flex w-full flex-col gap-3">
      <span className="text-xs font-semibold tracking-[0.02em] text-surface-inverse-muted">
        Organizer Invite Code
      </span>
      <div className="flex items-center justify-between gap-2 rounded-sm border border-surface-inverse-border bg-white/[0.08] px-3.5 py-2.5">
        <code className="min-w-0 truncate select-all font-mono text-lg font-bold tracking-[0.18em] text-surface-inverse-foreground siklo-tabular">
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
      <span className="text-pretty text-xs leading-relaxed tracking-[0.005em] text-surface-inverse-muted">
        Locks automatically once the cycle starts.
      </span>
    </div>
  );
}

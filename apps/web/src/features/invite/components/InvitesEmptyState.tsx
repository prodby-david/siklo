import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyCycleMotif } from "@/shared/components/delight";

export default function InvitesEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center p-10 sm:p-14 rounded-sm border border-dashed border-neutral-border bg-card text-center gap-4">
      <EmptyCycleMotif variant="invites" size="md" />

      <div className="space-y-1.5">
        <h3 className="text-base sm:text-lg siklo-display text-foreground">
          No Pending Invitations
        </h3>
        <p className="text-[13px] sm:text-sm text-neutral-subtext max-w-[46ch] leading-relaxed text-pretty">
          You don&apos;t have any group invitations at the moment. When circle
          organizers invite you to join, they will appear here.
        </p>
      </div>

      <Link
        href="/group"
        className="inline-flex h-10 items-center justify-center gap-2 rounded-sm bg-brand-accent px-5 text-xs font-bold text-brand-accent-foreground shadow-accent transition-colors hover:bg-brand-accent-hover"
      >
        <span>Go to My Groups</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

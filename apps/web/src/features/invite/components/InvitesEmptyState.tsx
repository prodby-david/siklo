import SendInviteButton from "@/shared/components/buttons/SendInviteButton";
import { EmptyCycleMotif } from "@/shared/components/delight";
import type { InvitesEmptyStateProps } from "../types/invite.types";

export default function InvitesEmptyState({ type }: InvitesEmptyStateProps = {}) {
  const isReceived = type === "received";
  const isSent = type === "sent";

  const title = isReceived
    ? "No Received Invitations"
    : isSent
      ? "No Sent Invitations"
      : "No Invitations Yet";

  const description = isReceived
    ? "You don't have any group invitations at the moment. When circle organizers invite you to join, they will appear here."
    : isSent
      ? "You haven't sent any invitations to other users yet. When you invite friends to your savings circles, you can track them here."
      : "You don't have any sent or received invitations at the moment. Invites will appear here once you send or receive one.";

  return (
    <div className="flex flex-col items-center justify-center p-10 sm:p-14 rounded-sm border border-dashed border-neutral-border bg-card text-center gap-4">
      <EmptyCycleMotif variant="invites" size="md" />

      <div className="space-y-1.5">
        <h3 className="text-base sm:text-lg siklo-display text-foreground">
          {title}
        </h3>
        <p className="text-[13px] sm:text-sm text-neutral-subtext max-w-[46ch] leading-relaxed text-pretty">
          {description}
        </p>
      </div>

      {!isReceived && <SendInviteButton />}
    </div>
  );
}

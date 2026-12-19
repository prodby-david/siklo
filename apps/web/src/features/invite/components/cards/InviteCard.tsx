"use client";

import { Check, X } from "lucide-react";
import InviteStatusBadge from "../InviteStatusBadge";
import formatDate from "@/shared/utils/formatDate";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";
import type { ReceivedInviteCardProps } from "../../types/invite.types";

export default function InviteCard({
  invite,
  onAccept,
  onDecline,
  isProcessing = false,
}: ReceivedInviteCardProps) {
  const groupName =
    invite.groupName ?? invite.group?.name ?? "Savings Circle";
  const contributionAmount =
    invite.contributionAmount ?? invite.group?.contributionAmount ?? 0;
  const billingCycle =
    invite.billingCycle ?? invite.group?.billingCycle ?? "MONTHLY";
  const organizerName =
    invite.invitedBy?.name ?? invite.organizer?.name ?? "Circle Organizer";
  const isPending = invite.status === "PENDING";

  return (
    <div
      className={`rounded-sm border bg-card p-5 transition-colors duration-150 flex flex-col justify-between gap-4 ${
        isPending
          ? "border-neutral-border-strong/75 hover:border-brand-accent/60"
          : "border-neutral-border hover:border-neutral-border-strong"
      }`}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold tracking-tight text-foreground truncate">
              {groupName}
            </h3>
            <p className="text-xs text-neutral-subtext truncate mt-0.5">
              Invited by{" "}
              <strong className="font-semibold text-foreground">
                {organizerName}
              </strong>
            </p>
          </div>
          <InviteStatusBadge status={invite.status} />
        </div>

        <div className="flex items-end justify-between gap-2 pt-3 border-t border-neutral-border/80">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span className="text-xl text-foreground siklo-metric truncate">
              <span className="siklo-currency text-neutral-subtext">₱</span>
              {contributionAmount.toLocaleString()}
            </span>
            <span className="rounded-sm bg-surface-sunken px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-neutral-subtext shrink-0">
              {billingCycle}
            </span>
          </div>

          <span className="text-xs text-neutral-subtext siklo-tabular shrink-0">
            {formatDate(invite.createdAt)}
          </span>
        </div>
      </div>

      {isPending ? (
        <div className="flex items-center gap-2.5 pt-3 border-t border-neutral-border/80">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onDecline?.(invite.id)}
            disabled={isProcessing}
            className="flex-1 text-xs text-neutral-subtext hover:border-danger-border hover:bg-danger-bg hover:text-danger"
          >
            <ActionStateLabel
              state={isProcessing ? "loading" : "idle"}
              idleLabel="Decline"
              loadingLabel="Updating..."
              idleIcon={<X className="w-3.5 h-3.5" />}
            />
          </Button>
          <Button
            type="button"
            variant="brand"
            size="sm"
            onClick={() => onAccept?.(invite.id)}
            disabled={isProcessing}
            className="flex-1 text-xs shadow-none"
          >
            <ActionStateLabel
              state={isProcessing ? "loading" : "idle"}
              idleLabel="Accept Invite"
              loadingLabel="Accepting..."
              idleIcon={<Check className="w-3.5 h-3.5" />}
            />
          </Button>
        </div>
      ) : (
        <div className="pt-3 border-t border-neutral-border/80 flex items-center justify-between text-xs text-neutral-subtext">
          <span>Invitation {invite.status.toLowerCase()}</span>
          <span>{formatDate(invite.createdAt)}</span>
        </div>
      )}
    </div>
  );
}

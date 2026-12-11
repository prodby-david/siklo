"use client";

import { Send } from "lucide-react";
import { CopyMicroButton } from "@/shared/components/delight";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import FormFieldError from "@/shared/components/feedback/FormFieldError";
import { Button } from "@/shared/components/ui/button";
import { useErrorShake } from "@/shared/hooks/useErrorShake";
import useOrganizerInvite from "../hooks/useOrganizerInvite";
import type { OrganizerInviteSectionProps } from "../types/invite.types";

export default function OrganizerInviteSection({
  groupId,
  inviteCode,
  maxMembers,
  membershipsCount,
  isOrganizer = true,
}: OrganizerInviteSectionProps) {
  const {
    copied,
    email,
    setEmail,
    localError,
    setLocalError,
    isPending,
    isMembersFull,
    handleCopyCode,
    handleSendInvite,
  } = useOrganizerInvite({
    groupId,
    inviteCode,
    maxMembers,
    membershipsCount,
  });
  const isShaking = useErrorShake(Boolean(localError), localError ?? undefined);

  return (
    <div className="w-full min-w-0 border border-neutral-border rounded-sm p-5 sm:p-6 bg-card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-border pb-4">
        <h3 className="text-base font-bold tracking-tight text-foreground">
          Invite Members
        </h3>

        <span className="px-2.5 py-0.5 rounded-sm text-xs font-semibold bg-surface-sunken text-foreground siklo-tabular">
          {membershipsCount} / {maxMembers} Slots Filled
        </span>
      </div>

      {inviteCode && (
        <div className="flex flex-col gap-2 p-4 rounded-sm border border-neutral-border bg-surface-sunken/70">
          <span className="siklo-label text-neutral-subtext">
            Group Invite Code
          </span>

          <div className="flex items-center gap-2">
            <code className="font-mono text-sm font-semibold bg-card px-3.5 py-2.5 rounded-sm border border-neutral-border text-foreground flex-1 tracking-[0.12em] select-all truncate">
              {inviteCode}
            </code>
            <CopyMicroButton
              copied={copied}
              onCopy={handleCopyCode}
              label="Copy Code"
              copiedLabel="Copied"
              variant="accent"
              size="sm"
              className="h-10 px-4"
              liveAnnouncement="Group invite code copied to clipboard"
            />
          </div>
        </div>
      )}

      {isOrganizer ? (
        <form onSubmit={handleSendInvite} className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-foreground">
            Direct Email Invite
          </label>

          <div className={`flex flex-col sm:flex-row items-center gap-2 ${isShaking ? "siklo-error-shake" : ""}`}>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (localError) setLocalError(null);
              }}
              disabled={isPending || isMembersFull}
              aria-invalid={Boolean(localError)}
              placeholder="Enter user email address"
              className={`w-full h-10 rounded-sm border bg-background px-3.5 text-xs text-foreground placeholder:text-neutral-subtext focus:outline-none transition-colors disabled:opacity-50 ${
                localError
                  ? "border-danger bg-danger-bg/20 focus:border-danger"
                  : "border-neutral-border focus:border-brand-accent"
              }`}
            />
            <Button
              type="submit"
              variant="default"
              disabled={isPending || isMembersFull || !email.trim()}
              className="w-full sm:w-auto px-5 text-xs shrink-0"
            >
              <ActionStateLabel
                state={isPending ? "loading" : "idle"}
                idleLabel="Send Invite"
                loadingLabel="Sending..."
                idleIcon={<Send className="w-3.5 h-3.5" />}
              />
            </Button>
          </div>

          <FormFieldError message={localError ?? undefined} />

          {isMembersFull && (
            <p className="text-xs text-warning font-semibold mt-1">
              Group has reached maximum member capacity.
            </p>
          )}
        </form>
      ) : (
        <p className="p-4 rounded-sm border border-neutral-border bg-surface-sunken/50 text-xs text-neutral-subtext">
          Once all member slots are filled, the organizer will start the group
          cycle.
        </p>
      )}
    </div>
  );
}

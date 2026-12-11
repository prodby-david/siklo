"use client";

import { Megaphone, X, Send } from "lucide-react";
import type { GroupAnnouncementDialogProps } from "@/features/groups/types/group.types";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";
import { useGroupAnnouncement } from "../../hooks/useGroupAnnouncement";

export default function GroupAnnouncementDialog({
  groupId,
}: GroupAnnouncementDialogProps) {
  const {
    isOpen,
    setIsOpen,
    message,
    setMessage,
    isPending,
    handleSubmit,
  } = useGroupAnnouncement(groupId);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-neutral-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand-accent hover:text-brand-accent active:scale-98"
        title="Post Announcement"
      >
        <Megaphone className="h-3.5 w-3.5 text-brand-accent" />
        <span>Post Announcement</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-inverse/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="siklo-surface-elevated relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto p-5 sm:p-6">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute right-4 top-4 cursor-pointer rounded-sm p-1.5 text-neutral-subtext transition-colors hover:bg-surface-sunken hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 space-y-0.5 pr-6">
              <h3 className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground">
                <Megaphone className="h-4 w-4 text-brand-accent" />
                <span>Post Announcement</span>
              </h3>
              <p className="text-xs text-neutral-subtext">
                Broadcast an update to all members in this group activity feed.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Announcement Message
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="e.g. Next round payout scheduled this Friday! Please prepare your contribution proofs."
                  className="w-full resize-none rounded-sm border border-neutral-border bg-surface-sunken/50 p-3 text-xs text-foreground transition-colors placeholder:text-neutral-subtext/70 focus:border-brand-accent focus:bg-card focus:outline-none"
                  disabled={isPending}
                />
              </div>

              <div className="flex flex-col-reverse gap-2.5 border-t border-neutral-border/80 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="h-10 w-full cursor-pointer rounded-sm border border-neutral-border bg-card px-4 text-center text-xs font-semibold text-foreground transition-colors hover:bg-surface-sunken sm:w-auto"
                >
                  Cancel
                </button>
                <Button
                  type="submit"
                  variant="brand"
                  disabled={isPending || !message.trim()}
                  className="w-full text-xs sm:w-auto"
                >
                  <ActionStateLabel
                    state={isPending ? "loading" : "idle"}
                    idleLabel="Post Announcement"
                    loadingLabel="Posting..."
                    idleIcon={<Send className="h-3.5 w-3.5" />}
                  />
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

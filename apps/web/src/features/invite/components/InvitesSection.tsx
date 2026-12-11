"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Inbox, Send } from "lucide-react";
import {
  MotionPanelSwap,
  MotionTabIndicator,
  SIKLO_TRANSITION,
} from "@/shared/motion";
import InvitesHeader from "./InvitesHeader";
import InvitesEmptyState from "./InvitesEmptyState";
import InviteCard from "./cards/InviteCard";
import Skeleton from "@/shared/components/loader/Skeleton";
import { useGetUserPendingInvites } from "../hooks/useGetUserPendingInvites";
import useAcceptInvite from "../hooks/useAcceptInvite";
import useDeclineInvite from "../hooks/useDeclineInvite";
import type { InviteType, ReceivedInvite } from "../types/invite.types";

export default function InvitesSection() {
  const [activeTab, setActiveTab] = useState<InviteType>("received");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const { data: rawInvites, isLoading } = useGetUserPendingInvites();
  const acceptMutation = useAcceptInvite();
  const declineMutation = useDeclineInvite();

  const receivedInvites: ReceivedInvite[] = Array.isArray(rawInvites)
    ? rawInvites.map((item) => ({
        id: item.id,
        groupId: item.groupId,
        groupName: item.group?.name ?? "Savings Circle",
        contributionAmount: item.group?.contributionAmount ?? 0,
        billingCycle: item.group?.billingCycle ?? "MONTHLY",
        invitedBy: {
          id: item.organizer?.id ?? "",
          name: item.organizer?.name ?? "Circle Organizer",
        },
        status: item.status,
        createdAt: item.createdAt,
      }))
    : [];

  const handleAccept = (id: string) => {
    setProcessingId(id);
    acceptMutation.mutate(id, {
      onSettled: () => setProcessingId(null),
    });
  };

  const handleDecline = (id: string) => {
    setProcessingId(id);
    declineMutation.mutate(id, {
      onSettled: () => setProcessingId(null),
    });
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <InvitesHeader />

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1 p-1 bg-surface-sunken rounded-sm border border-neutral-border/80">
          <button
            type="button"
            onClick={() => setActiveTab("received")}
            className={`relative flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
              activeTab === "received"
                ? "text-foreground"
                : "text-neutral-subtext hover:text-foreground"
            }`}
          >
            {activeTab === "received" && (
              <MotionTabIndicator
                layoutId="invites-tab-pill"
                className="pointer-events-none absolute inset-0 rounded-sm bg-card"
              />
            )}
            <Inbox className="relative z-10 w-3.5 h-3.5" />
            <span className="relative z-10">Received</span>
            {receivedInvites.length > 0 && (
              <span
                className={`relative z-10 rounded-sm px-1.5 py-0.5 text-[10px] font-bold siklo-tabular ${
                  activeTab === "received"
                    ? "bg-brand-accent-soft text-brand-accent"
                    : "bg-card text-neutral-subtext"
                }`}
              >
                {receivedInvites.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sent")}
            className={`relative flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
              activeTab === "sent"
                ? "text-foreground"
                : "text-neutral-subtext hover:text-foreground"
            }`}
          >
            {activeTab === "sent" && (
              <MotionTabIndicator
                layoutId="invites-tab-pill"
                className="pointer-events-none absolute inset-0 rounded-sm bg-card"
              />
            )}
            <Send className="relative z-10 w-3.5 h-3.5" />
            <span className="relative z-10">Sent</span>
          </button>
        </div>
      </div>

      <MotionPanelSwap panelKey={activeTab}>
        {activeTab === "received" ? (
          isLoading ? (
            <div
              role="status"
              aria-label="Loading invitations"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2"
            >
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="rounded-sm border border-neutral-border bg-card p-5 h-44 flex flex-col justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                  <Skeleton className="h-9 w-full mt-4" />
                </div>
              ))}
            </div>
          ) : receivedInvites.length === 0 ? (
            <InvitesEmptyState type="received" />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              <AnimatePresence initial={false}>
                {receivedInvites.map((invite) => (
                  <motion.div
                    key={invite.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={SIKLO_TRANSITION.fast}
                  >
                    <InviteCard
                      type="received"
                      invite={invite}
                      onAccept={handleAccept}
                      onDecline={handleDecline}
                      isProcessing={processingId === invite.id}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )
        ) : (
          <InvitesEmptyState type="sent" />
        )}
      </MotionPanelSwap>
    </div>
  );
}

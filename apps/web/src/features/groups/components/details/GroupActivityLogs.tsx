"use client";

import { formatDateTime12h } from "@/shared/utils/formatDate";
import useGetGroupActivities from "@/features/groups/hooks/useGetGroupActivities";
import { useMemo } from "react";
import { Activity, Archive, Megaphone, Radio } from "lucide-react";
import SikloSpinner from "@/shared/components/loader/SikloSpinner";
import { EmptyCycleMotif } from "@/shared/components/delight";
import {
  mapApiActivitiesToEvents,
  buildDerivedEvents,
} from "../../utils/groupActivity";
import { GroupActivityLogsProps } from "../../types/group-activity.types";

export default function GroupActivityLogs({
  group,
  memberships,
  isCycleDone = false,
  isConnected = false,
}: GroupActivityLogsProps) {
  const { data: activities = [], isLoading } = useGetGroupActivities(group.id);

  const organizer = memberships?.find(
    (m) => m.userId === group.organizerId,
  )?.user;
  const organizerName = group.organizer?.name || organizer?.name || "Organizer";

  const events = useMemo(() => {
    const derived = buildDerivedEvents(
      group,
      memberships,
      organizerName,
      activities,
    );
    const apiEvents = mapApiActivitiesToEvents(activities);
    const merged = [...derived, ...apiEvents];
    merged.sort((a, b) => b.date.getTime() - a.date.getTime());
    return merged;
  }, [group, memberships, organizerName, activities]);

  return (
    <section className="space-y-4 rounded-sm border border-neutral-border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-neutral-border/80 pb-4">
        <h2 className="siklo-display flex items-center gap-2 text-base text-foreground">
          <Activity className="h-4 w-4 text-neutral-subtext" />
          <span>Activity Logs</span>
        </h2>

        <div className="flex items-center gap-2">
          {isCycleDone ? (
            <>
              <span className="inline-flex items-center gap-1 rounded-sm bg-success-bg/80 px-2.5 py-1 text-[11px] font-semibold text-success">
                <Archive className="h-3 w-3" />
                Completed Archive
              </span>
              <span className="rounded-sm bg-surface-sunken px-2.5 py-1 text-[11px] font-semibold text-neutral-subtext siklo-tabular">
                {events.length} Events
              </span>
            </>
          ) : isConnected ? (
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-success-bg/80 px-2.5 py-1 text-[11px] font-semibold text-success">
              <Radio className="h-3 w-3 text-success" />
              Live Sync
            </span>
          ) : (
            <span className="rounded-sm bg-surface-sunken px-2.5 py-1 text-[11px] font-semibold text-neutral-subtext siklo-tabular">
              {events.length} Events
            </span>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 text-neutral-subtext">
          <SikloSpinner size="md" tone="accent" />
          <span className="text-xs font-medium">Loading activity timeline...</span>
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-neutral-border bg-surface-sunken/40 px-4 py-8 text-center">
          <EmptyCycleMotif variant="ledger" size="sm" />
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-foreground">No ledger activity yet</p>
            <p className="text-[11px] text-neutral-subtext">
              Contributions, verifications, and announcements will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="relative max-h-[400px] divide-y divide-neutral-border/65 overflow-y-auto pr-1 no-scrollbar">
          {events.map((event) => {
            const Icon = event.icon;
            const isAnnouncement = event.type === "ANNOUNCEMENT";

            if (isAnnouncement) {
              return (
                <div key={event.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-3 rounded-sm border border-brand-accent/20 bg-brand-accent-soft/75 p-3.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-brand-accent/15 text-brand-accent">
                      <Megaphone className="h-3.5 w-3.5" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-[11px] font-bold text-brand-accent">
                        Announcement
                      </span>
                      <p className="text-pretty text-xs font-semibold leading-relaxed text-foreground">
                        {event.text}
                      </p>
                      <span className="text-[11px] font-medium text-foreground/70 siklo-tabular">
                        {formatDateTime12h(event.date)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={event.id}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm ${event.iconColor}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="text-pretty text-xs font-medium leading-relaxed text-foreground">
                    {event.text}
                  </p>
                  <span className="text-[11px] text-neutral-subtext siklo-tabular">
                    {formatDateTime12h(event.date)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

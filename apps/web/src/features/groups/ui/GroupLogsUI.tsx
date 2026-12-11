"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Activity } from "lucide-react";
import GroupActivityLogs from "../components/details/GroupActivityLogs";
import { useGroupDetails } from "../hooks/useGroupDetails";
import useGroupSocket from "../hooks/useGroupSocket";
import GroupLogsSkeleton from "../components/states/GroupLogsSkeleton";

export default function GroupLogsUI() {
  const params = useParams();
  const groupId = typeof params.groupId === "string" ? params.groupId : "";
  const { data, isLoading } = useGroupDetails();
  const { isConnected } = useGroupSocket(data?.id ?? "");

  if (isLoading) {
    return <GroupLogsSkeleton />;
  }

  if (!data) {
    return (
      <main className="flex min-h-screen flex-1 items-center justify-center bg-background p-6 md:p-10">
        <p className="text-sm font-semibold text-neutral-subtext">
          Group not found
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex-1 bg-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/group/${groupId}`}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-neutral-border bg-card px-3 py-2 text-xs font-bold text-neutral-subtext transition-colors duration-150 hover:border-brand-accent/50 hover:text-foreground active:scale-98"
          >
            <ArrowLeft className="h-4 w-4 text-brand-accent" />
            <span>Back to Group</span>
          </Link>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-brand-accent" />
            <h1 className="siklo-display text-xl text-foreground sm:text-2xl">
              Detailed Activity Logs
            </h1>
          </div>
        </div>

        <GroupActivityLogs
          group={data}
          memberships={data.memberships}
          isConnected={isConnected}
        />
      </div>
    </main>
  );
}

"use client";

import { Layers, Activity, Clock, CheckCircle2 } from "lucide-react";
import GroupListSkeleton from "../components/states/GroupListSkeleton";
import {
  MotionPanelSwap,
  MotionTabIndicator,
  StaggerReveal,
  StaggerRevealItem,
} from "@/shared/motion";
import CreateGroupButton from "../components/buttons/CreateGroup";
import JoinGroupModal from "../components/modals/JoinGroupModal";
import EmptyGroupState from "@/features/dashboard/components/EmptyGroupState";
import GroupCardItem from "../components/cards/GroupCardItem";
import { useGroupList } from "../hooks/useGroupList";

export default function GroupListUI() {
  const {
    filter,
    setFilter,
    counts,
    displayGroups,
    isLoading,
  } = useGroupList();

  if (isLoading) {
    return <GroupListSkeleton />;
  }

  const filterTabs = [
    { key: "ALL", label: "All Groups", count: counts.allCount, icon: Layers },
    { key: "ACTIVE", label: "Active", count: counts.activeCount, icon: Activity },
    { key: "PENDING", label: "Pending", count: counts.pendingCount, icon: Clock },
    { key: "COMPLETED", label: "Completed", count: counts.completedCount, icon: CheckCircle2 },
  ] as const;

  return (
    <main className="min-h-screen flex-1 bg-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5 text-center sm:text-left">
            <h1 className="siklo-display text-balance text-2xl text-foreground sm:text-3xl">
              My Savings Groups
            </h1>
            <p className="text-pretty text-sm leading-relaxed text-neutral-subtext">
              Manage active Paluwagan cycles and completed circles.
            </p>
          </div>
          <div className="flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <JoinGroupModal />
            <CreateGroupButton />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-sm border border-neutral-border bg-card p-1 sm:inline-flex sm:w-fit sm:items-center">
          {filterTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`relative inline-flex h-9 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-sm px-3.5 text-xs font-semibold transition-colors duration-150 ${
                  isActive
                    ? "text-brand-accent-foreground"
                    : "text-neutral-subtext hover:bg-surface-sunken/70 hover:text-foreground"
                }`}
              >
                {isActive && (
                  <MotionTabIndicator
                    layoutId="group-list-filter-pill"
                    className="absolute inset-0 rounded-sm bg-brand-accent"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={`relative z-10 text-[11px] font-bold siklo-tabular ${
                    isActive
                      ? "text-brand-accent-foreground/85"
                      : "text-neutral-subtext"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <MotionPanelSwap panelKey={filter}>
          {displayGroups.length === 0 ? (
            <EmptyGroupState filter={filter} />
          ) : (
            <StaggerReveal
              immediate
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
            >
              {displayGroups.map((group) => (
                <StaggerRevealItem key={group.id}>
                  <GroupCardItem group={group} />
                </StaggerRevealItem>
              ))}
            </StaggerReveal>
          )}
        </MotionPanelSwap>
      </div>
    </main>
  );
}

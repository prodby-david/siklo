"use client";

import { useState } from "react";
import type { GroupFilterStatus } from "@/features/groups/types/group.types";
import CycleCards from "../components/cards/CycleCards";

export default function ActiveCycleSection() {
  const [selectedStatus, setSelectedStatus] =
    useState<GroupFilterStatus>("ALL");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-neutral-border pb-3">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm sm:text-base font-bold tracking-tight text-foreground">
            Paluwagan Circles
          </h3>
          <p className="text-xs text-neutral-subtext text-pretty">
            Browse your ongoing and pending savings circles by status.
          </p>
        </div>

        <div className="flex items-center p-1 bg-surface-sunken rounded-sm border border-neutral-border/80 text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSelectedStatus("ALL")}
            className={`px-3 py-1.5 rounded-sm text-xs transition-colors cursor-pointer ${
              selectedStatus === "ALL"
                ? "bg-card text-foreground font-semibold"
                : "text-neutral-subtext hover:text-foreground font-medium"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setSelectedStatus("ACTIVE")}
            className={`px-3 py-1.5 rounded-sm text-xs transition-colors cursor-pointer ${
              selectedStatus === "ACTIVE"
                ? "bg-card text-foreground font-semibold"
                : "text-neutral-subtext hover:text-foreground font-medium"
            }`}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => setSelectedStatus("PENDING")}
            className={`px-3 py-1.5 rounded-sm text-xs transition-colors cursor-pointer ${
              selectedStatus === "PENDING"
                ? "bg-card text-foreground font-semibold"
                : "text-neutral-subtext hover:text-foreground font-medium"
            }`}
          >
            Pending
          </button>
        </div>
      </div>

      <CycleCards statusFilter={selectedStatus} />
    </div>
  );
}

"use client";

import useGetGroup from "../../../groups/hooks/useGetGroup";
import type { Group, ExtendedGroup } from "@/features/groups/types/group.types";
import type { CycleCardsProps } from "../../types/dashboard.types";
import EmptyGroupState from "../EmptyGroupState";
import CycleCardsSkeleton from "../skeletons/CycleCardsSkeleton";
import CycleCard from "./CycleCard";

export default function CycleCards({ statusFilter = "ALL" }: CycleCardsProps) {
  const queryParam = statusFilter === "ALL" ? undefined : statusFilter;
  const { data = [], isLoading } = useGetGroup(queryParam);

  if (isLoading) {
    return <CycleCardsSkeleton />;
  }

  if (data.length === 0) {
    return <EmptyGroupState filter={statusFilter} />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
      {data.slice(0, 4).map((group: Group) => {
        const extendedGroup = group as ExtendedGroup;
        return <CycleCard key={extendedGroup.id} group={extendedGroup} />;
      })}
    </div>
  );
}

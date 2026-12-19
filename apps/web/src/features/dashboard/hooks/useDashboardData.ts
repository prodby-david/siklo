import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import useGetGroup from "@/features/groups/hooks/useGetGroup";
import { fetchNearestDue } from "../api/fetchNearestDue";
import {
  deriveDashboardInsights,
  deriveContributionDueStatus,
  deriveOrganizerTasks,
} from "../utils/dashboardAgenda";
import { Group } from "@/features/groups/types/group.types";

export function useDashboardData() {
  const { data: user, isLoading: isUserLoading } = useGetCurrentName();
  const { data: groups = [], isLoading: isGroupsLoading } = useGetGroup();

  const { data: nearestDue, isLoading: isNearestDueLoading } = useQuery({
    queryKey: ["nearest-due"],
    queryFn: fetchNearestDue,
    refetchInterval: 30000,
  });

  const firstName = user?.name?.split(" ")[0] || "User";

  const activeParticipatingGroups = groups.filter(
    (group: Group) =>
      !group.isCycleDone &&
      group.memberships?.some((m) => m.userId === user?.id),
  );

  const totalPayoutPool = activeParticipatingGroups.reduce(
    (sum: number, group: Group) => {
      const activeMemberCount = group.startDate
        ? (group.memberships?.length ?? 0)
        : group.maxMembers;
      return (
        sum + group.contributionAmount * activeMemberCount * group.cycleDuration
      );
    },
    0,
  );

  const perTurnContribution = activeParticipatingGroups.reduce(
    (sum: number, group: Group) => sum + group.contributionAmount,
    0,
  );

  const primaryBillingCycle =
    activeParticipatingGroups.length === 1
      ? activeParticipatingGroups[0]?.billingCycle
      : "";

  const dueGroupName = nearestDue?.dueGroupName || "";
  const dueGroupId = nearestDue?.dueGroupId || "";
  const nextContributionAmount = nearestDue?.nextContributionAmount || 0;
  const activeGroupsCount = nearestDue?.activeGroupsCount ?? groups.length;
  const nearestDueDate = nearestDue?.nearestDueDate || null;

  const dueGroup = useMemo(
    () => groups.find((g: Group) => g.id === dueGroupId),
    [groups, dueGroupId],
  );

  const { paymentStatus: dueContributionStatus, daysOverdue: dueDaysOverdue } =
    useMemo(
      () =>
        deriveContributionDueStatus(
          dueGroup,
          nearestDueDate,
          user?.id,
          nextContributionAmount,
        ),
      [dueGroup, nearestDueDate, user?.id, nextContributionAmount],
    );

  const nextPayoutDate = nearestDue?.nextPayoutDate || null;
  const nextPayoutAmount = nearestDue?.nextPayoutAmount || 0;
  const nextPayoutGroupName = nearestDue?.nextPayoutGroupName || "";
  const nextPayoutGroupId = nearestDue?.nextPayoutGroupId || "";

  const insights = useMemo(() => {
    return deriveDashboardInsights(groups, user?.id || "");
  }, [groups, user?.id]);

  const organizerTasks = useMemo(() => {
    return deriveOrganizerTasks(groups, user?.id || "");
  }, [groups, user?.id]);

  return {
    firstName,
    groups,
    alerts: insights.alerts,
    organizerTasks,
    agenda: insights.agenda,
    healthStats: insights.healthStats,
    activities: insights.activities,
    isLoading: isUserLoading || isGroupsLoading || isNearestDueLoading,
    stats: {
      totalPayoutPool,
      perTurnContribution,
      primaryBillingCycle,
      nextPayoutAmount,
      nextPayoutDate,
      nextPayoutGroupName,
      nextPayoutGroupId,
      dueGroupName,
      dueGroupId,
      nearestDueDate,
      activeGroupsCount,
      nextContributionAmount,
      dueContributionStatus,
      dueDaysOverdue,
    },
  };
}

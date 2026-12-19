"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import useGetGroupById from "./useGetGroupById";
import useStartGroupCycle from "./useStartGroupCycle";
import useDeleteGroup from "./useDeleteGroup";
import useGroupSocket from "./useGroupSocket";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import {
  calculateGroupTurnState,
  type GroupTurnStateResult,
} from "../utils/groupTurnCalculator";
import {
  calculateCycleDetails,
  calculateGroupTimeline,
  getPayoutDate,
} from "../utils/groupCalculations";
import type { GroupRound, Membership, PaymentRecord } from "../types/group.types";

export function useGroupPageController() {
  const params = useParams();
  const router = useRouter();
  const rawGroupId = params?.groupId;
  const groupId =
    typeof rawGroupId === "string"
      ? rawGroupId
      : Array.isArray(rawGroupId)
        ? rawGroupId[0]
        : "";

  const { data, isLoading } = useGetGroupById(groupId);
  const { isConnected } = useGroupSocket(data?.id ?? "");
  const { data: currentUser, isLoading: isCurrentUserLoading } =
    useGetCurrentName();
  const currentUserId = currentUser?.id;

  const { mutateAsync: startCycle, isPending: isStarting } =
    useStartGroupCycle();
  const { mutateAsync: deleteGroup, isPending: isDeleting } = useDeleteGroup();

  const [copied, setCopied] = useState(false);

  const hasStarted = Boolean(data?.startDate);
  const isOrganizer = Boolean(
    currentUserId && data?.organizerId && currentUserId === data.organizerId,
  );
  const hasMinimumMembersToStart = (data?.memberships?.length ?? 0) >= 3;
  const hasSparseFreeChoosingSlots = useMemo(() => {
    if (hasStarted || data?.payoutSequence !== "FREECHOOSING") {
      return false;
    }

    const assignedPositions = (data?.memberships ?? [])
      .map((member: Membership) => member.position)
      .filter((position: number) => position > 0);
    if (assignedPositions.length === 0) {
      return false;
    }

    return Math.max(...assignedPositions) > assignedPositions.length;
  }, [hasStarted, data?.payoutSequence, data?.memberships]);
  const activeMemberCount =
    hasStarted && (data?.memberships?.length ?? 0) > 0
      ? data.memberships.length
      : data?.maxMembers ?? 0;

  const turnState = useMemo<GroupTurnStateResult>(() => {
    if (!data?.memberships) {
      return {
        paidUserIdsByTurn: {},
        pendingUserIdsByTurn: {},
        rejectedUserIdsByTurn: {},
        paidOrganizerFeeUserIds: new Set<string>(),
        readyForPayoutTurns: new Set<string>(),
        disbursedTurns: new Set<string>(),
        confirmedTurns: new Set<string>(),
        completedDisbursementDates: {},
        currentCycle: 1,
        currentTurn: 1,
        isCycleDone: false,
      };
    }

    return calculateGroupTurnState(
      data.memberships,
      data.rounds ?? [],
      data.payments ?? [],
      data.cycleDuration || 1,
      hasStarted,
      data.organizerId,
      data.organizerFeeAmount || 0,
    );
  }, [data, hasStarted]);

  const {
    isCycleDone,
    currentCycle,
    currentTurn,
    completedDisbursementDates,
  } = turnState;

  const activeKey = `${currentCycle}-${currentTurn}`;
  const isCurrentUserPaid = Boolean(
    currentUserId &&
      !isCycleDone &&
      turnState.paidUserIdsByTurn[activeKey]?.has(currentUserId),
  );
  const isCurrentUserPending = Boolean(
    currentUserId &&
      !isCycleDone &&
      turnState.pendingUserIdsByTurn[activeKey]?.has(currentUserId),
  );
  const isCurrentUserRejected = Boolean(
    currentUserId &&
      !isCycleDone &&
      turnState.rejectedUserIdsByTurn[activeKey]?.has(currentUserId),
  );

  const handleStartCycle = async () => {
    if (!data?.id) return;
    try {
      await startCycle(data.id);
      toast.success("Group cycle started successfully!");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to start cycle"));
    }
  };

  const handleDeleteGroup = async () => {
    if (!data?.id) return;
    try {
      await deleteGroup(data.id);
      toast.success("Group deleted successfully");
      router.push("/group");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete group"));
    }
  };

  const handleCopyInviteCode = () => {
    if (!data?.inviteCode) return;
    navigator.clipboard.writeText(data.inviteCode);
    setCopied(true);
    toast.success("Invite code copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const timeline = useMemo(() => {
    if (!data) return null;
    if (data.startDate) {
      const groupTimeline = calculateGroupTimeline({
        contributionAmount: data.contributionAmount || 0,
        maxMembers: activeMemberCount,
        cycleDuration: data.cycleDuration || 1,
        billingCycle: data.billingCycle || "MONTHLY",
        startDate: data.startDate,
      });
      return {
        ...groupTimeline,
        startDate: new Date(data.startDate),
      };
    }

    const details = calculateCycleDetails(
      data.contributionAmount || 0,
      data.maxMembers || 0,
      data.cycleDuration || 1,
      data.billingCycle || "MONTHLY",
    );
    return {
      ...details,
      startDate: null,
      endDate: null,
    };
  }, [data, activeMemberCount]);

  const currentRound = useMemo(
    () =>
      data?.rounds?.find(
        (round: GroupRound) =>
          round.cycleNumber === currentCycle &&
          round.roundNumber === currentTurn,
      ),
    [data?.rounds, currentCycle, currentTurn],
  );

  const currentRoundId = currentRound?.id;

  const currentRoundTargetDate = useMemo(() => {
    if (!data) return null;
    if (currentRound?.targetDate) return currentRound.targetDate;
    return getPayoutDate(
      data.startDate,
      currentTurn,
      data.billingCycle || "MONTHLY",
      completedDisbursementDates,
      currentCycle,
      activeMemberCount,
    );
  }, [
    data,
    currentRound?.targetDate,
    currentTurn,
    completedDisbursementDates,
    currentCycle,
    activeMemberCount,
  ]);

  const currentMembership = useMemo(
    () =>
      data?.memberships?.find(
        (m: Membership) => m.userId === currentUserId,
      ),
    [data?.memberships, currentUserId],
  );

  const organizerFeeNum = data?.organizerFeeAmount || 0;
  const hasAlreadyPaidOrganizerFee = useMemo(
    () =>
      Boolean(
        currentUserId &&
          (data?.payments || []).some(
            (p: PaymentRecord) =>
              p.userId === currentUserId &&
              p.status === "VERIFIED" &&
              (organizerFeeNum > 0
                ? (p.organizerFeeAmount || 0) >= organizerFeeNum
                : (p.organizerFeeAmount || 0) > 0),
          ),
      ),
    [currentUserId, data?.payments, organizerFeeNum],
  );

  return {
    data,
    isLoading: isLoading || !groupId,
    copied,
    isConnected,
    handleCopyInviteCode,
    timeline,
    turnState,
    isOrganizer,
    hasStarted,
    hasMinimumMembersToStart,
    hasSparseFreeChoosingSlots,
    activeMemberCount,
    isCycleDone,
    currentCycle,
    currentTurn,
    currentRoundId,
    currentRoundTargetDate,
    currentMembership,
    hasAlreadyPaidOrganizerFee,
    isCurrentUserPaid,
    isCurrentUserPending,
    isCurrentUserRejected,
    handleStartCycle,
    isStarting,
    handleDeleteGroup,
    isDeleting,
    currentUser,
    isCurrentUserLoading,
    currentUserId,
  };
}

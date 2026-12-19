import { Membership, PaymentRecord, GroupRound, PaymentMethodKey } from "@/features/groups/types/group.types";
import type { GroupTurnStateResult } from "../utils/groupTurnCalculator";

export interface DisbursePayoutPayload {
  paymentMethod: PaymentMethodKey;
  referenceNumber?: string;
  proofUrl?: string;
}

export type ShowcaseGroup = TurnDetailGroup & {
  id: string;
  name?: string;
  cycleDuration: number;
  payoutSequence: string;
  memberships: Membership[];
  inviteCode?: string | null;
};

export interface GroupTurnShowcaseProps {
  group: ShowcaseGroup;
  isOrganizer: boolean;
  hasStarted?: boolean;
  currentUserId?: string;
  currentUserAvatarUrl?: string | null;
  turnState?: GroupTurnStateResult;
}

export type MemberContributionActivityStatus =
  | "PAID"
  | "PENDING"
  | "REJECTED"
  | "UNPAID";

export interface ShowcaseTurnCardProps {
  position: number;
  membership?: Membership;
  isSelected: boolean;
  isReceived?: boolean;
  isDisbursed?: boolean;
  isReadyForPayout?: boolean;
  isCurrent: boolean;
  isCycleDone?: boolean;
  hasStarted?: boolean;
  activeCollectionTurn?: number;
  memberPaymentStatus?: MemberContributionActivityStatus;
  calculatedDate: Date | null;
  onSelect: (position: number) => void;
  organizerId?: string;
}

export interface TurnDetailGroup {
  id?: string;
  contributionAmount: number | string;
  maxMembers: number;
  cycleDuration?: number;
  billingCycle: string;
  startDate?: string | Date | null;
  payoutSequence?: string;
  organizerId?: string;
  isOrganizerParticipating?: boolean;
  allowedPaymentMethods?: ("E_WALLET" | "BANK_TRANSFER" | "CASH")[];
  paymentDetails?: string | null;
  gracePeriodDays?: number;
  latePenaltyAmount?: number;
  organizerFeeAmount?: number;
  rounds?: GroupRound[];
  payments?: PaymentRecord[];
  activeMemberCount?: number;
  memberships?: Membership[];
}

export interface TurnDetailPanelProps {
  selectedTurn: number;
  selectedMemberName: string;
  selectedMembership?: Membership;
  isSelectedPaid: boolean;
  isSelectedPending?: boolean;
  isSelectedRejected?: boolean;
  isSelectedTurnReceived?: boolean;
  isSelectedTurnDisbursed?: boolean;
  calculatedPayoutDate: Date | null;
  group: TurnDetailGroup;
  isOrganizer: boolean;
  isCurrentTurn: boolean;
  isCycleDone: boolean;
  currentCycle: number;
  currentTurn?: number;
  onJumpToCurrentTurn?: () => void;
  hasStarted?: boolean;
  currentUserId?: string;
  currentUserAvatarUrl?: string | null;
  hasSelectedMemberPaidOrganizerFee?: boolean;
  hasCurrentMemberPaidOrganizerFee?: boolean;
  onSelectSlot?: (position: number) => Promise<void>;
  isSelectingSlot?: boolean;
  onRemoveMember?: (memberUserId: string) => Promise<void>;
  isRemovingMember?: boolean;
  isRoundAllContributionsPaid?: boolean;
  isRoundDisbursed?: boolean;
  isRoundConfirmed?: boolean;
  onDisbursePayout?: (data: DisbursePayoutPayload) => Promise<void>;
  isDisbursingPayout?: boolean;
  onConfirmPayoutReceipt?: (data: { notes?: string }) => Promise<void>;
  isConfirmingPayoutReceipt?: boolean;
}

export interface MemberPaymentHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberName: string;
  payments: PaymentRecord[];
  rounds?: GroupRound[];
  currentCycle: number;
  selectedTurn: number;
}

export interface GroupRoundsStatusCardProps {
  groupName: string;
  hasStarted: boolean;
  isCycleDone: boolean;
  currentCycle: number;
  currentTurn: number;
  maxMembers: number;
  cycleDuration: number;
  contributionAmount: number | string;
  organizerId?: string;
  organizerFeeAmount?: number;
  rounds?: GroupRound[];
  payments?: PaymentRecord[];
  memberships?: Membership[];
}

export interface TurnQueueProps {
  memberships: Membership[];
  rounds: GroupRound[];
  maxMembers: number;
  selectedTurn: number;
  currentCycle: number;
  currentTurn: number;
  hasStarted: boolean;
  isCycleDone?: boolean;
  startDate?: string | Date | null;
  billingCycle: string;
  completedDisbursementDates: Record<string, Date>;
  readyForPayoutTurns?: Set<string>;
  confirmedTurns: Set<string>;
  disbursedTurns: Set<string>;
  activePaidUserIds?: Set<string>;
  activePendingUserIds?: Set<string>;
  activeRejectedUserIds?: Set<string>;
  organizerId?: string;
  onSelectTurn: (turn: number) => void;
}

export interface TurnActionPanelProps {
  selectedTurn: number;
  selectedMemberName: string;
  selectedMembership?: Membership;
  currentRound?: GroupRound;
  selectedRound?: GroupRound;
  group: TurnDetailGroup;
  currentCycle: number;
  currentUserId?: string;
  calculatedPayoutDate: Date | null;
  contributionAmount: number;
  poolTotal: number;
  isOrganizer: boolean;
  isCurrentTurn: boolean;
  isCycleDone: boolean;
  hasStarted: boolean;
  isUserSlotOwner: boolean;
  isSelectedTurnReceived: boolean;
  isSelectedTurnDisbursed: boolean;
  isSelectedPaid: boolean;
  isSelectedPending: boolean;
  isSelectedRejected: boolean;
  isOrganizerSelfAttested: boolean;
  hasCurrentMemberPaidOrganizerFee: boolean;
  isRoundAllContributionsPaid: boolean;
  isSelectingSlot: boolean;
  isDisbursingPayout: boolean;
  isConfirmingPayoutReceipt: boolean;
  onSelectSlot?: (position: number) => Promise<void>;
  onDisbursePayout?: (data: DisbursePayoutPayload) => Promise<void>;
  onConfirmPayoutReceipt?: (data: {
    notes?: string;
  }) => Promise<void>;
  accruedPenalty?: number;
}

export interface TurnPaymentStatusPanelProps {
  selectedTurn: number;
  selectedMemberName: string;
  currentTurn?: number;
  contributionAmount: number;
  poolTotal: number;
  hasStarted: boolean;
  hasSelectedMembership: boolean;
  isCurrentBeneficiary: boolean;
  isSelectedMemberOrganizer: boolean;
  isSelectedTurnReceived: boolean;
  isSelectedTurnDisbursed: boolean;
  isSelectedPaid: boolean;
  isSelectedPending: boolean;
  isSelectedRejected: boolean;
  isOrganizerSelfAttested: boolean;
  latePenaltyRate?: number;
  gracePeriodDays?: number;
  daysOverdue?: number;
  accruedPenalty?: number;
  paidPenalty?: number;
  disbursementReferenceNumber?: string | null;
  disbursementProofUrl?: string | null;
  receiptNotes?: string | null;
}

export interface TurnDetailHeaderProps {
  selectedTurn: number;
  hasStarted: boolean;
  isSelectedTurnReceived: boolean;
  isSelectedTurnDisbursed: boolean;
  isCurrentBeneficiary: boolean;
  currentCycle: number;
}

export interface TurnDetailBeneficiaryProps {
  selectedMemberName: string;
  initials: string;
  avatarUrl?: string | null;
  selectedMembership?: Membership;
  isSlotOrganizer: boolean;
  isUserSlotOwner: boolean;
  isRemovableMember: boolean;
  isRemovingMember: boolean;
  feeAmount: number;
  hasSelectedMemberPaidOrganizerFee: boolean;
  selectedTurn: number;
  onRemoveMember?: (memberUserId: string) => Promise<void>;
}

export interface TurnDetailMetricsProps {
  selectedTurn: number;
  maxMembers: number;
  poolTotal: number;
  calculatedPayoutDate: Date | null;
  latePenaltyRate?: number;
  gracePeriodDays?: number;
  accruedPenalty?: number;
  paidPenalty?: number;
  daysOverdue?: number;
}

export interface TurnDetailHistoryBarProps {
  paymentCount: number;
  onOpenHistory: () => void;
}

export interface TurnActionWaitingStateProps {
  icon: React.ReactNode;
  message: React.ReactNode;
  className?: string;
}

export interface DisbursePayoutActionProps {
  group: TurnDetailGroup;
  currentRound?: GroupRound;
  currentCycle: number;
  selectedMemberName: string;
  selectedMembership?: Membership;
  selectedTurn: number;
  poolTotal: number;
  isDisbursingPayout: boolean;
  onDisbursePayout?: (data: DisbursePayoutPayload) => Promise<void>;
}

export interface SubmitContributionActionProps {
  currentRound?: GroupRound;
  group: TurnDetailGroup;
  contributionAmount: number;
  currentUserId?: string;
  calculatedPayoutDate: Date | null;
  isSelectedRejected: boolean;
  hasCurrentMemberPaidOrganizerFee: boolean;
  accruedPenalty?: number;
}

export interface GroupRoundsSummaryCardsProps {
  maxMembers: number;
  contributionAmount: number;
  poolTotal: number;
  hasStarted: boolean;
  activeBeneficiaryName: string;
  currentTurn: number;
  isCycleDone: boolean;
  isRoundReceived: boolean;
  isRoundDisbursed: boolean;
  isRoundAllPaid: boolean;
  verifiedPaymentsCount: number;
}

export interface GroupRoundsProgressBarsProps {
  currentTurn: number;
  verifiedPaymentsCount: number;
  maxMembers: number;
  progressPercent: number;
  organizerFeeAmount: number;
  paidOrganizerFeeCount: number;
  nonOrganizerCount: number;
  feeProgressPercent: number;
}

export interface MemberPaymentHistoryItemProps {
  payment: PaymentRecord;
  roundInfo: {
    cycleNumber: number;
    roundNumber: number;
  };
  onViewReceipt?: (receiptUrl: string) => void;
}

export interface GroupTurnShowcaseHeaderProps {
  payoutSequence: string;
  groupId: string;
  isOrganizer: boolean;
  hasStarted: boolean;
  isCycleDone: boolean;
  currentCycle: number;
  cycleDuration: number;
  totalPayoutNum: number;
}

import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import type { InviteStatus } from "../types/invite.types";

export const INVITE_STATUS_CONFIG: Record<
  InviteStatus,
  {
    label: string;
    icon: typeof Clock;
    badgeClass: string;
  }
> = {
  PENDING: {
    label: "Pending",
    icon: Clock,
    badgeClass: "bg-warning-bg/75 text-warning",
  },
  ACCEPTED: {
    label: "Accepted",
    icon: CheckCircle2,
    badgeClass: "bg-success-bg/75 text-success",
  },
  DECLINED: {
    label: "Declined",
    icon: XCircle,
    badgeClass: "bg-danger-bg/80 text-danger",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: AlertCircle,
    badgeClass: "bg-surface-sunken text-neutral-subtext",
  },
};

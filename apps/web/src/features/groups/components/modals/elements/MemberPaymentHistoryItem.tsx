import { ShieldCheck, Clock, AlertCircle, FileImage } from "lucide-react";
import formatDate, { formatDateTime12h } from "@/shared/utils/formatDate";
import type { MemberPaymentHistoryItemProps } from "@/features/groups/types/showcase.types";

export default function MemberPaymentHistoryItem({
  payment,
  roundInfo,
  onViewReceipt,
}: MemberPaymentHistoryItemProps) {
  const isVerified = payment.status === "VERIFIED";
  const isPending = payment.status === "PENDING";
  const isRejected = payment.status === "REJECTED";
  const isOrganizerSelfAttested =
    payment.verificationSource === "ORGANIZER_SELF_ATTESTED";

  return (
    <div className="flex flex-col gap-2.5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-xs font-extrabold siklo-tabular ${
              isVerified
                ? "border border-success/35 bg-success-bg text-success"
                : isPending
                ? "border border-warning/35 bg-warning-bg text-warning"
                : "border border-danger-border bg-danger-bg text-danger"
            }`}
          >
            #{roundInfo.roundNumber}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-foreground siklo-tabular">
                Cycle {roundInfo.cycleNumber} / Turn #{roundInfo.roundNumber}
              </span>
              <span className="rounded-sm border border-neutral-border bg-surface-sunken px-2 py-0.5 text-[10px] font-bold uppercase text-neutral-subtext">
                {payment.paymentMethod.replace("_", " ")}
              </span>
            </div>
            <span className="mt-0.5 block text-[11px] text-neutral-subtext">
              {payment.createdAt
                ? formatDateTime12h(payment.createdAt)
                : formatDate(new Date())}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="siklo-metric text-base text-foreground">
            <span className="siklo-currency text-neutral-subtext">₱</span>
            {Number(payment.totalAmount || 0).toLocaleString()}
          </span>
          {Number(payment.penaltyAmount) > 0 && (
            <span className="text-[11px] font-bold text-warning siklo-tabular">
              Incl. ₱{Number(payment.penaltyAmount).toLocaleString()} penalty
            </span>
          )}
          {isVerified ? (
            <span className="flex items-center gap-1 rounded-sm border border-success/35 bg-success-bg px-2.5 py-0.5 text-[10px] font-extrabold text-success">
              <ShieldCheck className="h-3 w-3" />
              {isOrganizerSelfAttested
                ? "Organizer Self-Declared"
                : "Verified"}
            </span>
          ) : isPending ? (
            <span className="flex items-center gap-1 rounded-sm border border-warning/35 bg-warning-bg px-2.5 py-0.5 text-[10px] font-extrabold text-warning">
              <Clock className="h-3 w-3" /> Pending Approval
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-sm border border-danger-border bg-danger-bg px-2.5 py-0.5 text-[10px] font-extrabold text-danger">
              <AlertCircle className="h-3 w-3" /> Rejected
            </span>
          )}
        </div>
      </div>

      {payment.referenceNumber && (
        <div className="rounded-sm border border-neutral-border bg-surface-sunken px-3 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-foreground siklo-tabular">
          Ref: {payment.referenceNumber}
        </div>
      )}

      {payment.proofUrl && onViewReceipt && (
        <button
          type="button"
          onClick={() => onViewReceipt(payment.proofUrl!)}
          className="flex w-fit cursor-pointer items-center gap-1.5 rounded-sm border border-neutral-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-accent hover:text-brand-accent"
        >
          <FileImage className="h-3.5 w-3.5 text-neutral-subtext" />
          <span>View Receipt</span>
        </button>
      )}

      {isRejected && (payment.rejectionReason || payment.rejectionProofUrl) && (
        <div className="space-y-2 rounded-sm border border-danger-border bg-danger-bg p-3 text-xs">
          {payment.rejectionReason && (
            <div className="space-y-0.5">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-danger">
                Rejection Reason
              </span>
              <p className="text-xs leading-relaxed text-foreground/85">
                {payment.rejectionReason}
              </p>
            </div>
          )}
          {payment.rejectionProofUrl && onViewReceipt && (
            <button
              type="button"
              onClick={() => onViewReceipt(payment.rejectionProofUrl!)}
              className="flex w-fit cursor-pointer items-center gap-1.5 rounded-sm border border-danger-border bg-card px-3 py-1.5 text-xs font-semibold text-danger transition-colors hover:opacity-85"
            >
              <FileImage className="h-3.5 w-3.5" />
              <span>View Rejection Proof</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

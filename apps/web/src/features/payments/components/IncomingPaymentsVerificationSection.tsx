"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Eye, Users } from "lucide-react";
import { SIKLO_TRANSITION } from "@/shared/motion";
import useVerifyPayment from "../hooks/useVerifyPayment";
import { usePendingPayments } from "../hooks/usePendingPayments";
import type {
  IncomingPaymentsVerificationSectionProps,
  IncomingPaymentItem,
} from "../types/payment.types";
import ReceiptImagePreviewModal from "./modals/ReceiptImagePreviewModal";
import PaymentRejectionReasonModal from "./modals/PaymentRejectionReasonModal";

export default function IncomingPaymentsVerificationSection({
  groupId,
  isOrganizer = true,
}: IncomingPaymentsVerificationSectionProps) {
  const [selectedPayment, setSelectedPayment] =
    useState<IncomingPaymentItem | null>(null);
  const [rejectingPayment, setRejectingPayment] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const { data: payments = [] } = usePendingPayments(groupId, isOrganizer);
  const { verify, isVerifying } = useVerifyPayment();

  const handleApprove = async (paymentId: string) => {
    await verify(paymentId);
  };

  if (!isOrganizer || payments.length === 0) {
    return null;
  }

  return (
    <section className="flex w-full flex-col overflow-hidden rounded-sm border border-neutral-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-warning/25 bg-warning-bg/65 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-warning" />
          <h2 className="flex flex-wrap items-center gap-2 text-sm font-bold tracking-tight text-foreground sm:text-base">
            <span>Incoming Payments Verification</span>
            <span className="rounded-sm bg-warning px-2.5 py-0.5 text-[11px] font-bold text-brand-accent-foreground siklo-tabular">
              {payments.length} Pending
            </span>
          </h2>
        </div>
      </div>

      <div className="divide-y divide-neutral-border/80">
        <AnimatePresence initial={false}>
          {payments.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SIKLO_TRANSITION.fast}
              className="flex flex-col items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-sunken/35 sm:flex-row sm:items-center sm:px-6"
            >
            <div className="flex min-w-0 flex-col gap-1 text-left">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-sm font-bold text-foreground">
                  {p.user?.name || "Member"}
                </span>
                <span className="rounded-sm bg-brand-accent-soft px-2 py-0.5 text-[11px] font-semibold text-brand-accent siklo-tabular">
                  Turn #{p.round?.roundNumber || 1}
                </span>
                <span className="font-medium text-neutral-subtext">
                  {p.paymentMethod.replace("_", " ")}
                </span>
                {p.group && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-subtext">
                    <span className="h-3 w-px bg-neutral-border" aria-hidden="true" />
                    <Users className="h-3 w-3 text-neutral-subtext" />
                    <span>{p.group.name}</span>
                  </span>
                )}
              </div>

              {p.referenceNumber && (
                <p className="text-xs text-neutral-subtext">
                  Ref:{" "}
                  <strong className="font-mono font-semibold tracking-wider text-foreground siklo-tabular">
                    {p.referenceNumber}
                  </strong>
                </p>
              )}
            </div>

            <div className="flex w-full items-center justify-between gap-4 border-t border-neutral-border/80 pt-3 sm:w-auto sm:justify-end sm:border-t-0 sm:pt-0">
              <strong className="siklo-metric text-lg text-foreground">
                <span className="siklo-currency text-neutral-subtext">₱</span>
                {p.totalAmount.toLocaleString()}
              </strong>

              <button
                type="button"
                onClick={() => setSelectedPayment(p)}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-sm bg-brand-accent px-4 text-xs font-bold text-brand-accent-foreground transition-colors duration-150 hover:bg-brand-accent-hover active:scale-98"
              >
                <Eye className="h-4 w-4" />
                <span>Preview Receipt</span>
              </button>
            </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <ReceiptImagePreviewModal
        isOpen={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        imageUrl={selectedPayment?.proofUrl || null}
        payment={selectedPayment}
        onApprove={handleApprove}
        onReject={(paymentId, name) => setRejectingPayment({ id: paymentId, name })}
        isProcessing={isVerifying}
      />

      {rejectingPayment && (
        <PaymentRejectionReasonModal
          isOpen={Boolean(rejectingPayment)}
          onClose={() => setRejectingPayment(null)}
          paymentId={rejectingPayment.id}
          memberName={rejectingPayment.name}
        />
      )}
    </section>
  );
}

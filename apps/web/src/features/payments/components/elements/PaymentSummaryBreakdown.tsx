import PaymentLatePenaltyRow from "./PaymentLatePenaltyRow";
import { PaymentSummaryBreakdownProps } from "../../types/payment.types";

export default function PaymentSummaryBreakdown({
  baseAmount,
  lateFee,
  organizerFee = 0,
  totalAmount,
}: PaymentSummaryBreakdownProps) {
  return (
    <div className="siklo-surface-accent space-y-2 p-4">
      <div className="flex items-center justify-between text-xs text-foreground/80">
        <span>Base Contribution</span>
        <span className="font-bold text-foreground siklo-tabular">
          ₱{baseAmount.toLocaleString()}
        </span>
      </div>

      {organizerFee > 0 && (
        <div className="flex items-center justify-between text-xs text-foreground/80">
          <span>One-Time Organizer Fee</span>
          <span className="font-bold text-foreground siklo-tabular">
            ₱{organizerFee.toLocaleString()}
          </span>
        </div>
      )}

      <PaymentLatePenaltyRow lateFee={lateFee} />

      <div className="flex items-baseline justify-between border-t border-brand-accent/25 pt-2.5">
        <span className="siklo-label text-foreground">
          Total Due
        </span>
        <span className="siklo-metric text-2xl text-brand-accent">
          <span className="siklo-currency opacity-85">₱</span>
          {totalAmount.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

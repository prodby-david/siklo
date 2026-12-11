import { Wallet } from "lucide-react";
import { PAYMENT_METHOD_ICONS } from "../../../constants/group.constants";
import type { GroupInfoPaymentSectionProps } from "../../../types/group.types";

export default function GroupInfoPaymentSection({
  allowedMethods = ["E_WALLET", "BANK_TRANSFER", "CASH"],
  paymentDetails,
}: GroupInfoPaymentSectionProps) {
  return (
    <>
      <div className="space-y-2 border-t border-neutral-border/60 pt-2.5">
        <span className="block text-xs font-medium text-neutral-subtext">
          Payment Channels
        </span>
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {allowedMethods.map((m) => {
            const info = PAYMENT_METHOD_ICONS[m] || { label: m, icon: Wallet };
            const IconComp = info.icon;
            return (
              <span
                key={m}
                className="inline-flex items-center gap-1.5 rounded-sm bg-surface-sunken px-2.5 py-1 text-[11px] font-semibold text-foreground"
              >
                <IconComp className="h-3 w-3 text-neutral-subtext" />
                <span>{info.label}</span>
              </span>
            );
          })}
        </div>
      </div>

      {paymentDetails && (
        <div className="space-y-1 rounded-sm border border-neutral-border/80 bg-surface-sunken/60 p-3.5">
          <span className="block text-[11px] font-semibold text-neutral-subtext">
            Organizer Payment Account Details
          </span>
          <p className="whitespace-pre-wrap font-mono text-xs font-medium leading-relaxed text-foreground">
            {paymentDetails}
          </p>
        </div>
      )}
    </>
  );
}

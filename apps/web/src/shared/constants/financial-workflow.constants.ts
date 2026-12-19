import type { FinancialLifecycleStage } from "@/shared/types/financial-workflow.types";

export const FINANCIAL_LIFECYCLE_STAGES: readonly FinancialLifecycleStage[] = [
  {
    step: "01",
    id: "payment-submitted",
    title: "Payment Submitted",
    ledgerStatus: "Pending Verification",
    actor: "Member",
    outsideSiklo:
      "Transfers turn contribution directly to the organizer via GCash, Maya, bank transfer, or cash.",
    inSikloLedger:
      "Submits reference number and receipt image as proof (participating organizers record self-declared contributions).",
  },
  {
    step: "02",
    id: "payment-verified",
    title: "Payment Verified",
    ledgerStatus: "Verified / Rejected",
    actor: "Organizer",
    outsideSiklo:
      "Confirms actual funds received in their wallet, bank account, or cash on hand.",
    inSikloLedger:
      "Approves proof as Verified on the shared ledger, or rejects with a reason so the member can resubmit.",
  },
  {
    step: "03",
    id: "payout-recorded",
    title: "Payout Recorded",
    ledgerStatus: "Disbursed",
    actor: "Organizer",
    outsideSiklo:
      "Once all round contributions are verified, transfers the pooled lump sum directly to the turn beneficiary.",
    inSikloLedger:
      "Logs disbursement channel, reference number, and transfer proof on the active round.",
  },
  {
    step: "04",
    id: "payout-confirmed",
    title: "Payout Confirmed",
    ledgerStatus: "Received",
    actor: "Beneficiary",
    outsideSiklo:
      "Verifies that the full lump-sum payout arrived in their account or cash on hand.",
    inSikloLedger:
      "Confirms payout receipt to seal the turn and open the next round (organizers self-confirm transparently on their own turn).",
  },
];

export const NON_CUSTODIAL_BOUNDARY: {
  headline: string;
  summary: string;
  notes: readonly string[];
} = {
  headline: "Non-Custodial Shared Ledger · 0% Platform Cuts",
  summary:
    "Siklo never holds, receives, or transfers money and charges 0% platform cuts on payout pools. Members transfer contributions directly to the group organizer outside Siklo (GCash, Maya, bank transfer, or cash); the organizer verifies proofs and distributes the pooled lump sum directly to each turn's beneficiary outside Siklo.",
  notes: [
    "Rejected proofs allow member resubmission with the organizer's rejection reason logged on the shared ledger.",
    "When the organizer participates or receives a turn, contributions and payout confirmations are recorded transparently as organizer self-declarations and self-confirmations.",
    "Siklo charges 0% platform cuts on payout pools, while any optional one-time fee set by a non-participating organizer is disclosed upfront before joining.",
  ],
};

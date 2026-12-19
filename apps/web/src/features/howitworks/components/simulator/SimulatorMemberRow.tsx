import type { SimulatorMember } from "../../types/simulator.types";
import { User, ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface SimulatorMemberRowProps {
  member: SimulatorMember;
  amount: number;
  isCurrentRecipient: boolean;
  simulationFinished: boolean;
  membersCount: number;
}

function formatSignedPeso(value: number): string {
  if (value < 0) {
    return `-₱${Math.abs(value).toLocaleString()}`;
  }
  return `${value > 0 ? "+" : ""}₱${value.toLocaleString()}`;
}

export default function SimulatorMemberRow({
  member,
  amount,
  isCurrentRecipient,
  simulationFinished,
  membersCount,
}: SimulatorMemberRowProps) {
  const isActiveRecipient = isCurrentRecipient && !simulationFinished;
  const netRoundGain = amount * (membersCount - 1);

  return (
    <div
      className={`grid grid-cols-1 items-center gap-3 px-4 py-3.5 transition-colors duration-150 sm:grid-cols-12 sm:px-6 ${
        isActiveRecipient ? "bg-brand-accent-soft/50" : "bg-card"
      }`}
    >
      <div className="flex items-center gap-3 sm:col-span-5">
        <User
          className={`h-4 w-4 shrink-0 ${
            isActiveRecipient ? "text-brand-accent" : "text-neutral-subtext"
          }`}
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
            <span className="truncate">{member.name}</span>
            {isActiveRecipient && (
              <span className="rounded-sm bg-brand-accent-soft px-2 py-0.5 text-xs font-semibold text-brand-accent">
                Recipient
              </span>
            )}
          </div>
          <div className="siklo-tabular text-xs text-neutral-subtext">
            Slot #{member.payoutRound}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-neutral-border pt-2.5 sm:col-span-7 sm:grid sm:grid-cols-7 sm:border-0 sm:pt-0">
        <div className="flex items-center text-sm sm:col-span-4 sm:justify-end">
          {simulationFinished ? (
            <span className="text-xs font-medium text-neutral-subtext">
              Cycle Finished
            </span>
          ) : isCurrentRecipient ? (
            <span className="siklo-tabular flex items-center gap-0.5 font-bold text-success">
              <ArrowUpRight className="h-3.5 w-3.5" />
              +₱{netRoundGain.toLocaleString()}
            </span>
          ) : (
            <span className="siklo-tabular flex items-center gap-0.5 font-medium text-neutral-subtext">
              <ArrowDownLeft className="h-3.5 w-3.5 text-neutral-subtext/70" />
              -₱{amount.toLocaleString()}
            </span>
          )}
        </div>

        <div
          className={`siklo-tabular text-right text-sm font-bold sm:col-span-3 ${
            member.netBalance > 0
              ? "text-success"
              : member.netBalance < 0
                ? "text-danger"
                : "text-foreground"
          }`}
        >
          {formatSignedPeso(member.netBalance)}
        </div>
      </div>
    </div>
  );
}

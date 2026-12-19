"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { RotateCw } from "lucide-react";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import { defaultMembers } from "@/features/hero/constants/hero.mocks";
import ShowcaseTurnCard from "./ShowcaseTurnCard";
import ShowcaseMemberDetail from "./ShowcaseMemberDetail";

export default function CycleTurnShowcase() {
  const [selectedTurn, setSelectedTurn] = useState<number>(3);

  const handleSelectTurn = useCallback((turn: number) => {
    setSelectedTurn(turn);
  }, []);

  const totalMembers = defaultMembers.length;
  const totalPool = defaultMembers.reduce(
    (sum, member) => sum + member.contributionAmount,
    0,
  );
  const currentRound =
    defaultMembers.find((member) => member.status === "current")?.payoutTurn ??
    1;

  const selectedMember =
    defaultMembers.find((m) => m.payoutTurn === selectedTurn) ||
    defaultMembers[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SIKLO_VIEWPORT}
      transition={{ duration: 0.4, ease: SIKLO_EASE }}
      className="relative z-10 w-full overflow-hidden rounded-sm border border-neutral-border bg-card"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-border px-6 py-4 sm:px-8 sm:py-5 md:flex-row md:items-center">
        <div className="flex items-center gap-2.5">
          <RotateCw className="h-4 w-4 shrink-0 text-brand-accent" />
          <h3 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
            Seamless Turn Rotations
          </h3>
        </div>

        <div className="siklo-tabular flex items-center gap-3 text-xs font-semibold">
          <span className="text-brand-accent">
            Round {currentRound} of {totalMembers}
          </span>
          <span className="text-neutral-border-strong" aria-hidden="true">
            |
          </span>
          <span className="text-foreground">
            ₱{totalPool.toLocaleString()} Payout Pool
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col border-b border-neutral-border lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-neutral-border bg-surface-sunken/45 px-6 py-2.5 sm:px-8">
            <span className="text-xs font-semibold text-neutral-subtext">
              Member Turn Queue
            </span>
            <span className="text-xs text-neutral-subtext">
              Select a turn
            </span>
          </div>

          <div className="divide-y divide-neutral-border">
            {defaultMembers.map((member) => (
              <ShowcaseTurnCard
                key={member.id}
                member={member}
                isSelected={selectedTurn === member.payoutTurn}
                onSelect={handleSelectTurn}
              />
            ))}
          </div>
        </div>

        <ShowcaseMemberDetail
          member={selectedMember}
          totalMembers={totalMembers}
          totalPool={totalPool}
        />
      </div>
    </motion.div>
  );
}

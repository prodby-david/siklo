"use client";

import { useId, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Coins, Crown, CheckCircle2 } from "lucide-react";
import { OdometerNumber, OpticalSurface } from "@/shared/components/overdrive";
import type { SimulatorMember } from "../../types/simulator.types";

interface CircularRotationWheelProps {
  members: SimulatorMember[];
  currentRound: number;
  totalRounds: number;
  potSize: number;
  onSelectMember: (round: number) => void;
}

const WHEEL_ARC_SPRING = {
  type: "spring" as const,
  stiffness: 150,
  damping: 24,
  mass: 0.85,
};

export default function CircularRotationWheel({
  members,
  currentRound,
  totalRounds,
  potSize,
  onSelectMember,
}: CircularRotationWheelProps) {
  const arcGradientId = useId();
  const prefersReducedMotion = useReducedMotion();
  const isComplete = currentRound > totalRounds;

  const activeRecipient = useMemo(
    () => members.find((m) => m.payoutRound === currentRound),
    [members, currentRound]
  );

  const radius = 125;
  const center = 160;
  const circumference = 2 * Math.PI * radius;

  const progressRatio = isComplete
    ? 1
    : Math.min(1, Math.max(0, (currentRound - 1) / Math.max(totalRounds, 1)));
  const activeDashOffset = circumference * (1 - progressRatio);

  const memberPositions = useMemo(() => {
    const total = members.length;
    return members.map((member, index) => {
      const angle = (2 * Math.PI * index) / total - Math.PI / 2;
      const x = center + radius * Math.cos(angle);
      const y = center + radius * Math.sin(angle);
      return { member, x, y, angle };
    });
  }, [members]);

  const activeNodePosition = useMemo(
    () =>
      memberPositions.find(({ member }) => member.payoutRound === currentRound),
    [currentRound, memberPositions]
  );

  return (
    <div className="relative flex flex-col items-center justify-center p-4 sm:p-6 select-none">
      <div className="relative w-[320px] h-[320px] sm:w-[360px] sm:h-[360px] flex items-center justify-center">
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 320 320"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={arcGradientId}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="var(--brand-accent)" />
              <stop offset="100%" stopColor="#2dd4bf" />
            </linearGradient>
          </defs>

          <circle
            cx="160"
            cy="160"
            r="125"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="text-brand-accent/25"
          />

          {prefersReducedMotion ? (
            <circle
              cx="160"
              cy="160"
              r="125"
              stroke={`url(#${arcGradientId})`}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={activeDashOffset}
              transform="rotate(-90 160 160)"
            />
          ) : (
            <motion.circle
              cx="160"
              cy="160"
              r="125"
              stroke={`url(#${arcGradientId})`}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={false}
              animate={{ strokeDashoffset: activeDashOffset }}
              transition={WHEEL_ARC_SPRING}
              transform="rotate(-90 160 160)"
            />
          )}

          {!isComplete &&
            memberPositions.map(({ member, x, y }) => {
              if (member.payoutRound === currentRound) return null;
              return (
                <line
                  key={member.id}
                  x1={x}
                  y1={y}
                  x2="160"
                  y2="160"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  className="text-brand-accent/22 transition-opacity duration-200"
                />
              );
            })}

          {!isComplete && activeNodePosition && (
            <line
              x1="160"
              y1="160"
              x2={activeNodePosition.x}
              y2={activeNodePosition.y}
              stroke={`url(#${arcGradientId})`}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
        </svg>

        <OpticalSurface
          tone="anchor"
          spotlightSize={220}
          className="siklo-surface-anchor relative z-10 flex h-36 w-36 flex-col items-center justify-center rounded-full p-3 text-center shadow-elevated sm:h-40 sm:w-40"
        >
          <div className="mb-1 flex h-8 w-8 items-center justify-center rounded-full bg-teal-400/15 text-teal-400">
            <Coins className="h-4 w-4" />
          </div>

          <span className="text-xs font-bold text-surface-inverse-muted">
            {isComplete ? (
              "Completed"
            ) : (
              <span className="inline-flex items-center gap-1 siklo-tabular">
                <span>Round</span>
                <OdometerNumber value={currentRound} />
                <span>of {totalRounds}</span>
              </span>
            )}
          </span>

          <span className="siklo-metric text-base text-teal-400 sm:text-lg">
            <OdometerNumber value={potSize} prefix="₱" />
          </span>

          <span className="max-w-[120px] truncate text-xs font-medium text-surface-inverse-muted">
            {isComplete
              ? "All Funds Disbursed"
              : activeRecipient
              ? `To: ${activeRecipient.name}`
              : "Awaiting Turn"}
          </span>
        </OpticalSurface>

        {memberPositions.map(({ member, x, y }) => {
          const isCurrent = member.payoutRound === currentRound && !isComplete;
          const hasReceived = member.status === "received";

          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelectMember(member.payoutRound)}
              style={{
                left: `${(x / 320) * 100}%`,
                top: `${(y / 320) * 100}%`,
              }}
              title={`Round ${member.payoutRound}: ${member.name} (Click to jump)`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 p-1.5 rounded-full transition-[transform,colors,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                isCurrent
                  ? "bg-brand-accent text-brand-accent-foreground scale-110 z-20 ring-4 ring-brand-accent/25"
                  : hasReceived
                  ? "bg-card border-2 border-success text-foreground z-10"
                  : "bg-card border border-neutral-border text-neutral-subtext hover:border-brand-accent/50 z-10"
              }`}
            >
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
                  isCurrent
                    ? "bg-brand-accent-foreground/20 text-brand-accent-foreground"
                    : hasReceived
                    ? "bg-success/15 text-success"
                    : "bg-surface-sunken text-foreground"
                }`}
              >
                {isCurrent ? (
                  <Crown className="w-3.5 h-3.5" />
                ) : hasReceived ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  member.payoutRound
                )}
              </div>
              <span className="hidden max-w-[65px] truncate pr-1.5 text-xs font-bold sm:inline">
                {member.name}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-neutral-subtext mt-4 text-center">
        Tip: Click on any member around the wheel to view their payout turn.
      </p>
    </div>
  );
}

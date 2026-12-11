"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, UserCheck } from "lucide-react";
import { MotionTabIndicator, SIKLO_EASE } from "@/shared/motion";
import StepCard from "../components/StepCard";
import { HowItWorksProps, HowItWorksRole } from "../types/howitworks.types";
import {
  organizerSteps as defaultOrganizerSteps,
  memberSteps as defaultMemberSteps,
} from "../constants/howitworks.constants";

export const HowItWorksSection = ({
  title = "How to use this tool?",
  organizerSteps = defaultOrganizerSteps,
  memberSteps = defaultMemberSteps,
  defaultRole = "ORGANIZER",
}: HowItWorksProps) => {
  const [activeRole, setActiveRole] = useState<HowItWorksRole>(defaultRole);

  const activeSteps = activeRole === "ORGANIZER" ? organizerSteps : memberSteps;

  const roleDescription =
    activeRole === "ORGANIZER"
      ? "A 3-step guide for group creators to manage members, verify contributions, and disburse turn payouts effortlessly."
      : "A 3-step guide for savers to join with an invite code, submit contribution proofs, and collect full rotation payouts.";

  return (
    <section className="relative z-10 flex w-full items-center bg-transparent py-16 sm:py-24">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex max-w-3xl flex-col items-center gap-4 text-center sm:mb-16">
          <h1 className="siklo-display text-4xl leading-[1.04] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-6xl">
            {title}
          </h1>

          <p className="max-w-[54ch] text-pretty text-base font-medium leading-[1.65] text-neutral-subtext sm:text-lg">
            {roleDescription}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 rounded-sm border border-neutral-border bg-surface-sunken p-1.5">
            <button
              type="button"
              onClick={() => setActiveRole("ORGANIZER")}
              className={`relative flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-bold transition-colors duration-150 sm:text-sm ${
                activeRole === "ORGANIZER"
                  ? "text-surface-inverse-foreground dark:text-brand-accent-foreground"
                  : "text-neutral-subtext hover:text-foreground"
              }`}
            >
              {activeRole === "ORGANIZER" && (
                <MotionTabIndicator
                  layoutId="howitworks-role-pill"
                  className="pointer-events-none absolute inset-0 rounded-sm bg-surface-inverse dark:bg-brand-accent"
                />
              )}
              <Crown className="relative z-10 h-4 w-4" />
              <span className="relative z-10">For Group Organizers</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveRole("MEMBER")}
              className={`relative flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2.5 text-xs font-bold transition-colors duration-150 sm:text-sm ${
                activeRole === "MEMBER"
                  ? "text-surface-inverse-foreground dark:text-brand-accent-foreground"
                  : "text-neutral-subtext hover:text-foreground"
              }`}
            >
              {activeRole === "MEMBER" && (
                <MotionTabIndicator
                  layoutId="howitworks-role-pill"
                  className="pointer-events-none absolute inset-0 rounded-sm bg-surface-inverse dark:bg-brand-accent"
                />
              )}
              <UserCheck className="relative z-10 h-4 w-4" />
              <span className="relative z-10">For Circle Members</span>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeRole}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: SIKLO_EASE }}
            className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-3 lg:gap-8"
          >
            {activeSteps.map((step) => (
              <StepCard
                key={`${activeRole}-${step.stepNumber}`}
                step={step}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default HowItWorksSection;

"use client";

import { motion, type Variants } from "framer-motion";
import { Notebook, BellRing, Lock } from "lucide-react";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";

export const SmartLedgerGuarantee = () => {
  const columnVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: (custom: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.36,
        delay: custom * 0.055,
        ease: SIKLO_EASE,
      },
    }),
  };

  return (
    <div className="grid w-full grid-cols-1 divide-y divide-neutral-border border-y border-neutral-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
      <motion.div
        custom={0}
        initial="hidden"
        whileInView="visible"
        viewport={SIKLO_VIEWPORT}
        variants={columnVariants}
        className="flex flex-col gap-3.5 py-8 lg:py-10 lg:pr-8"
      >
        <Notebook className="h-5 w-5 text-brand-accent" />
        <div className="space-y-2">
          <h4 className="text-lg font-bold tracking-tight text-foreground">
            Digital Paluwagan Notebook
          </h4>
          <p className="text-sm leading-relaxed text-neutral-subtext">
            Ditch lost notebooks and messy spreadsheets. Keep member turns,
            payouts, and balances cleanly organized in one simple place.
          </p>
        </div>
        <span className="mt-auto pt-2 text-xs font-semibold text-brand-accent">
          Always In Sync
        </span>
      </motion.div>

      <motion.div
        custom={1}
        initial="hidden"
        whileInView="visible"
        viewport={SIKLO_VIEWPORT}
        variants={columnVariants}
        className="flex flex-col gap-3.5 py-8 lg:px-8 lg:py-10"
      >
        <BellRing className="h-5 w-5 text-brand-accent" />
        <div className="space-y-2">
          <h4 className="text-lg font-bold tracking-tight text-foreground">
            Automated Reminders
          </h4>
          <p className="text-sm leading-relaxed text-neutral-subtext">
            Send friendly automated notifications to group members before
            payment due dates, keeping payments 99.4% on-time.
          </p>
        </div>
        <span className="mt-auto pt-2 text-xs font-semibold text-brand-accent">
          Zero Awkward Reminders
        </span>
      </motion.div>

      <motion.div
        custom={2}
        initial="hidden"
        whileInView="visible"
        viewport={SIKLO_VIEWPORT}
        variants={columnVariants}
        className="flex flex-col gap-3.5 py-8 lg:py-10 lg:pl-8"
      >
        <Lock className="h-5 w-5 text-brand-accent" />
        <div className="space-y-2">
          <h4 className="text-lg font-bold tracking-tight text-foreground">
            Transparent &amp; Tamper-Proof
          </h4>
          <p className="text-sm leading-relaxed text-neutral-subtext">
            Every payment record and payout collection is locked with group
            verification so everyone enjoys total peace of mind.
          </p>
        </div>
        <span className="mt-auto pt-2 text-xs font-semibold text-brand-accent">
          100% Honest Records
        </span>
      </motion.div>
    </div>
  );
};

export default SmartLedgerGuarantee;

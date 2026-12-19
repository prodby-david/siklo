"use client";

import { motion } from "framer-motion";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import CycleTurnShowcase from "./CycleTurnShowcase";
import SmartLedgerGuarantee from "./SmartLedgerGuarantee";

export default function RotationSystemSection() {
  return (
    <section className="relative z-10 flex w-full flex-col gap-12 border-y border-neutral-border bg-surface-sunken/70 py-20 transition-colors duration-300 sm:gap-16 sm:py-28">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SIKLO_VIEWPORT}
        transition={{ duration: 0.42, ease: SIKLO_EASE }}
        className="mx-auto grid w-full max-w-7xl grid-cols-1 items-end gap-5 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8"
      >
        <h2 className="siklo-display text-3xl text-foreground sm:text-4xl lg:col-span-7 lg:text-5xl">
          Automated Turn Scheduling &amp; Verified Payout Tracking
        </h2>
        <p className="max-w-[48ch] text-pretty text-sm font-medium leading-[1.65] text-neutral-subtext sm:text-base lg:col-span-5">
          Track every contribution proof, organizer verification, and
          recipient-confirmed payout in real time with full group transparency.
        </p>
      </motion.div>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-16 px-4 sm:px-6 lg:px-8">
        <CycleTurnShowcase />
        <SmartLedgerGuarantee />
      </div>
    </section>
  );
}

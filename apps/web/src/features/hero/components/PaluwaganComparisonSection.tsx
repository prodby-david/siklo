"use client";

import { motion } from "framer-motion";
import { ShieldCheck, FileWarning } from "lucide-react";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import { TRADITIONAL_DRAWBACKS, SIKLO_ADVANTAGES } from "../constants/hero.constants";
import ComparisonCard from "./ComparisonCard";

export default function PaluwaganComparisonSection() {
  return (
    <section className="relative z-10 w-full overflow-hidden border-b border-neutral-border bg-transparent py-20 sm:py-28">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SIKLO_VIEWPORT}
          transition={{ duration: 0.42, ease: SIKLO_EASE }}
          className="mb-14 flex max-w-3xl flex-col items-center gap-4 text-center sm:mb-16"
        >
          <h2 className="siklo-display text-3xl text-foreground sm:text-4xl lg:text-5xl">
            Why upgrade your Paluwagan to{" "}
            <span className="text-brand-accent">Siklo</span>?
          </h2>

          <p className="max-w-[54ch] text-pretty text-sm font-medium leading-[1.65] text-neutral-subtext sm:text-base">
            Ditch paper notebooks, messy spreadsheets, and awkward chats. Siklo
            brings 100% shared visibility and automated schedules to every round.
          </p>
        </motion.div>

        <div className="grid w-full grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:gap-8">
          <ComparisonCard
            title="Traditional Paper / Spreadsheets"
            subtitle="The Old Risky Way"
            icon={<FileWarning className="h-5 w-5 text-danger" />}
            items={TRADITIONAL_DRAWBACKS}
            variant="drawback"
            direction={-12}
            rotation={0}
          />

          <ComparisonCard
            title="Siklo Digital Ledger"
            subtitle="The Modern Smart Way"
            icon={<ShieldCheck className="h-5 w-5 text-teal-400" />}
            items={SIKLO_ADVANTAGES}
            variant="advantage"
            direction={12}
            rotation={0}
          />
        </div>
      </div>
    </section>
  );
}

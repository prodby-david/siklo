"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { safetyStandards } from "../constants/about.constants";
import getIcon from "../utils/getIcon";

export default function PaluwaganSafetyStandards() {
  return (
    <div className="flex w-full flex-col gap-12">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
        <h2 className="siklo-display text-3xl text-foreground sm:text-4xl lg:text-5xl">
          How Siklo Protects Your Group Ledger?
        </h2>

        <p className="max-w-2xl text-sm font-normal leading-relaxed text-neutral-subtext sm:text-base">
          Strict operational standards designed specifically to preserve
          community trust and eliminate disputes.
        </p>
      </div>

      <div className="grid grid-cols-1 divide-y divide-neutral-border overflow-hidden rounded-sm border border-neutral-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
        {safetyStandards.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{
              duration: 0.35,
              delay: index * 0.06,
              ease: [0.25, 1, 0.5, 1],
            }}
            className="flex flex-col justify-between gap-4 p-7 sm:p-8"
          >
            <div className="flex flex-col gap-3.5">
              {getIcon(item.id)}

              <h3 className="font-heading text-lg font-bold tracking-[-0.02em] text-foreground">
                {item.title}
              </h3>

              <p className="text-pretty text-sm font-normal leading-[1.65] text-neutral-subtext">
                {item.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.38, ease: [0.25, 1, 0.5, 1] }}
        className="siklo-surface-anchor flex w-full flex-col items-center justify-between gap-6 rounded-sm p-7 shadow-elevated sm:flex-row sm:p-10"
      >
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-lg font-bold tracking-tight text-surface-inverse-foreground">
            Have questions about how Siklo handles Paluwagan rules?
          </h3>
          <p className="text-sm text-surface-inverse-muted">
            Explore our complete, searchable Help &amp; Support knowledge base.
          </p>
        </div>

        <Link
          href="/help"
          className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm bg-brand-accent px-6 py-3 text-sm font-bold text-brand-accent-foreground transition-colors hover:bg-brand-accent-hover"
        >
          <span>Visit Help &amp; Support</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>
    </div>
  );
}

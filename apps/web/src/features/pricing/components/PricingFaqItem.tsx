"use client";

import { motion } from "framer-motion";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import { PricingFaqItemProps } from "../types/pricing.types";

export default function PricingFaqItem({ faq, idx }: PricingFaqItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SIKLO_VIEWPORT}
      transition={{
        duration: 0.34,
        delay: Math.min(idx * 0.04, 0.2),
        ease: SIKLO_EASE,
      }}
      className="space-y-2 py-6 first:pt-4 last:pb-4"
    >
      <h3 className="font-heading text-base font-bold tracking-[-0.015em] text-foreground sm:text-lg">
        {faq.question}
      </h3>
      <p className="siklo-prose text-sm text-neutral-subtext sm:text-[15px]">
        {faq.answer}
      </p>
    </motion.div>
  );
}

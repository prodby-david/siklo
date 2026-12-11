"use client";

import { motion } from "framer-motion";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import { coreValues } from "../constants/about.constants";
import CoreValueCardItem from "./CoreValueCardItem";

export default function AboutCoreValues() {
  return (
    <div className="flex w-full flex-col gap-10">
      <h2 className="siklo-display max-w-2xl text-3xl text-foreground sm:text-4xl lg:text-5xl">
        Built on Trust, Fairness &amp; Clarity
      </h2>

      <div className="grid grid-cols-1 divide-y divide-neutral-border border-y border-neutral-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        {coreValues.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SIKLO_VIEWPORT}
            transition={{
              duration: 0.38,
              delay: Math.min(index * 0.045, 0.18),
              ease: SIKLO_EASE,
            }}
            className="flex py-8 lg:px-8 lg:py-10 lg:first:pl-0 lg:last:pr-0"
          >
            <CoreValueCardItem item={item} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

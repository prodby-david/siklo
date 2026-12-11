"use client";

import { motion } from "framer-motion";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import { trustItems } from "../constants/about.constants";
import TrustCardItem from "./TrustCardItem";

export default function TrustCards() {
  return (
    <div className="grid w-full grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SIKLO_VIEWPORT}
        transition={{ duration: 0.4, ease: SIKLO_EASE }}
        className="flex flex-col gap-4 lg:sticky lg:top-28 lg:col-span-4"
      >
        <h2 className="siklo-display text-3xl text-foreground sm:text-4xl lg:text-5xl">
          Why Trust Siklo?
        </h2>

        <p className="text-pretty text-sm font-medium leading-[1.65] text-neutral-subtext sm:text-base">
          How we ensure transparency, clarity, and reliability in all your
          Paluwagan cycles.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
        {trustItems.map((item, index) => (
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
            className={`flex h-full flex-col ${
              index === 0 ? "sm:col-span-2" : ""
            }`}
          >
            <TrustCardItem item={item} featured={index === 0} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

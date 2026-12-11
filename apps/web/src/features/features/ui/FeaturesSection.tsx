"use client";

import { motion, AnimatePresence } from "framer-motion";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import FeatureCard from "../components/FeatureCard";
import FeatureCategoryFilter from "../components/FeatureCategoryFilter";
import { FeaturesSectionProps } from "../types/features.types";
import { defaultFeatures } from "../constants/features.constants";
import { useFeatures } from "../hooks/useFeatures";
import { PiggyBank } from "lucide-react";
import GetStartedButton from "@/shared/components/buttons/GetStartedButton";

export default function FeaturesSection({
  title = "Everything you need to run your savings group",
  subtitle = "Siklo brings transparency, automation, and peace of mind to Paluwagan cycles with powerful features built for Filipino savings circles.",
  features = defaultFeatures,
}: FeaturesSectionProps) {
  const { activeCategory, setActiveCategory, filteredFeatures } =
    useFeatures(features);

  const showFlagship = activeCategory === "all" && filteredFeatures.length >= 2;
  const flagshipFeatures = showFlagship ? filteredFeatures.slice(0, 2) : [];
  const remainingFeatures = showFlagship
    ? filteredFeatures.slice(2)
    : filteredFeatures;

  return (
    <section className="relative z-10 flex w-full items-center overflow-hidden bg-transparent py-16 sm:py-24">
      <div className="z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex max-w-3xl flex-col items-center gap-4 text-center">
          <h1 className="siklo-display text-4xl leading-[1.04] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-6xl">
            {title}
          </h1>

          <p className="max-w-[56ch] text-pretty text-base font-medium leading-[1.65] text-neutral-subtext sm:text-lg">
            {subtitle}
          </p>
        </div>

        <div className="w-full">
          <FeatureCategoryFilter
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />
        </div>

        {showFlagship && (
          <div className="mb-8 grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
            {flagshipFeatures.map((feature, index) => (
              <FeatureCard
                key={feature.id}
                feature={feature}
                variant={index === 0 ? "dark" : "accent"}
              />
            ))}
          </div>
        )}

        <div className="grid w-full grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {remainingFeatures.map((feature) => (
              <motion.div
                key={feature.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22, ease: SIKLO_EASE }}
                className="flex h-full flex-col"
              >
                <FeatureCard feature={feature} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SIKLO_VIEWPORT}
          transition={{ duration: 0.42, ease: SIKLO_EASE }}
          className="siklo-surface-anchor mt-16 flex w-full flex-col items-center justify-between gap-6 rounded-sm px-6 py-8 text-center shadow-elevated sm:flex-row sm:px-10 sm:py-10 sm:text-left"
        >
          <div className="min-w-0 space-y-1.5">
            <h2 className="text-xl font-extrabold tracking-tight text-surface-inverse-foreground sm:text-2xl">
              Bring your circle onto one shared ledger
            </h2>
            <p className="max-w-xl text-sm text-surface-inverse-muted">
              Start your first Paluwagan group free with automated turn math and
              verified contribution tracking.
            </p>
          </div>
          <div className="shrink-0">
            <GetStartedButton
              size="lg"
              text="Start Your Savings Cycle"
              icon={<PiggyBank className="h-5 w-5" />}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

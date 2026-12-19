"use client";

import FloatingTrackerVisualizer from "../components/FloatingTrackerVisualizer";
import Link from "next/link";
import { HeroProps } from "../types/hero.types";
import { BookOpen, Coins } from "lucide-react";
import GetStartedButton from "@/shared/components/buttons/GetStartedButton";
import { motion } from "framer-motion";
import {
  heroContainerVariants,
  heroVisualizerVariants,
  heroTitleVariants,
  heroSubtitleVariants,
  heroCtaVariants,
} from "../constants/hero.motion";

export const HeroSection = ({
  title = (
    <>
      Organize your{" "}
      <span className="text-brand-accent font-extrabold">rotating savings</span>{" "}
      with total clarity.
    </>
  ),
  subtitle = "Siklo is a simple online notebook for your saving group. Easily see who has paid, who gets paid next, and keep your savings organized without any stress.",
  primaryCtaText = "Let's Get Started",
  secondaryCtaText = "How Siklo Works",
  members,
  stats,
}: HeroProps) => {
  return (
    <section className="relative z-10 flex min-h-[calc(100svh-4rem)] w-full items-center overflow-hidden bg-transparent py-14 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16"
          variants={heroContainerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="flex min-w-0 flex-col items-center gap-6 text-center lg:col-span-6 lg:items-start lg:text-left">
            <motion.h1
              variants={heroTitleVariants}
              className="siklo-display text-4xl leading-[1.03] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[3.75rem] xl:text-[4.25rem]"
            >
              {title}
            </motion.h1>

            <motion.p
              variants={heroSubtitleVariants}
              className="max-w-[52ch] text-pretty text-base font-medium leading-[1.65] text-neutral-subtext sm:text-lg"
            >
              {subtitle}
            </motion.p>

            <motion.div
              variants={heroCtaVariants}
              className="mt-2 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4 lg:justify-start"
            >
              <div className="w-full sm:w-auto [&>div]:w-full [&>div>a]:w-full">
                <GetStartedButton
                  size="lg"
                  text={primaryCtaText}
                  icon={<Coins className="h-5 w-5" />}
                />
              </div>
              <Link
                href="/how-it-works"
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-sm border border-neutral-border-strong bg-card px-6 text-sm font-semibold text-foreground transition-colors duration-150 hover:border-brand-accent hover:text-brand-accent active:scale-[0.98] sm:w-auto"
              >
                <BookOpen className="h-4 w-4 text-brand-accent" />
                <span>{secondaryCtaText}</span>
              </Link>
            </motion.div>
          </div>

          <motion.div
            variants={heroVisualizerVariants}
            className="w-full min-w-0 lg:col-span-6"
          >
            <FloatingTrackerVisualizer members={members} stats={stats} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;

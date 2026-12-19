"use client";

import { motion } from "framer-motion";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import Navbar from "@/shared/components/nav/Navbar";
import Footer from "@/shared/components/footer/Footer";
import PricingCard from "./PricingCard";
import PricingBillingToggle from "./PricingBillingToggle";
import PricingFaqItem from "./PricingFaqItem";
import PricingComparisonTable from "./PricingComparisonTable";
import { PRICING_PLANS, PRICING_FAQS } from "../constants/pricing.constants";
import { usePricingView } from "../hooks/usePricingView";

export default function PricingView() {
  const { interval, toggleInterval } = usePricingView();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <section className="relative z-10 bg-transparent py-16 md:py-24">
          <div className="mx-auto max-w-7xl space-y-14 px-4 text-center sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl space-y-5">
              <h1 className="siklo-display text-4xl leading-[1.04] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-6xl">
                Affordable Plans for Every{" "}
                <span className="text-brand-accent">Paluwagan Group</span>
              </h1>

              <p className="mx-auto max-w-[54ch] text-pretty text-base font-medium leading-[1.65] text-neutral-subtext sm:text-lg">
                Start tracking your savings cycle free on the Starter plan with
                no hidden transaction cuts. Pro and Premium tiers are coming
                soon.
              </p>

              <div className="pt-3">
                <PricingBillingToggle
                  interval={interval}
                  onToggle={toggleInterval}
                />
              </div>
            </div>

            <div className="mx-auto grid max-w-lg grid-cols-1 items-stretch gap-6 pt-4 lg:max-w-none lg:grid-cols-3 lg:gap-8">
              {PRICING_PLANS.map((plan) => (
                <PricingCard
                  key={plan.id}
                  plan={plan}
                  interval={interval}
                />
              ))}
            </div>

            <PricingComparisonTable />
          </div>
        </section>

        <section className="relative z-10 border-y border-neutral-border bg-surface-sunken/70 py-20 md:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SIKLO_VIEWPORT}
              transition={{ duration: 0.4, ease: SIKLO_EASE }}
              className="space-y-3 lg:sticky lg:top-24 lg:col-span-4"
            >
              <h2 className="siklo-display text-3xl text-foreground sm:text-4xl">
                Frequently Asked Questions
              </h2>
              <p className="text-pretty text-sm font-medium leading-[1.65] text-neutral-subtext sm:text-base">
                Got questions about Siklo Paluwagan pricing? We have answers.
              </p>
            </motion.div>

            <div className="min-w-0 divide-y divide-neutral-border border-y border-neutral-border lg:col-span-8">
              {PRICING_FAQS.map((faq, idx) => (
                <PricingFaqItem key={idx} faq={faq} idx={idx} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

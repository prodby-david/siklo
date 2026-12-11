"use client";

import { motion } from "framer-motion";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import { OpticalSurface } from "@/shared/components/overdrive";
import {
  ShieldCheck,
  Wallet,
  CalendarClock,
  RefreshCcw,
} from "lucide-react";
import GetStartedButton from "@/shared/components/buttons/GetStartedButton";

export default function PaluwaganFinalCtaSection() {
  return (
    <section className="relative z-10 w-full overflow-hidden bg-transparent py-20 sm:py-28">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SIKLO_VIEWPORT}
          transition={{ duration: 0.42, ease: SIKLO_EASE }}
          className="w-full"
        >
          <OpticalSurface
            tone="anchor"
            spotlightSize={560}
            className="siklo-surface-anchor flex w-full flex-col items-center gap-7 overflow-hidden rounded-sm px-6 py-14 text-center shadow-elevated sm:px-14 sm:py-20"
          >
            <h2 className="siklo-display relative z-10 max-w-3xl text-3xl text-surface-inverse-foreground sm:text-5xl lg:text-[3.5rem]">
              Ready to simplify your{" "}
              <span className="text-teal-400">savings group</span>?
            </h2>

            <p className="relative z-10 max-w-[54ch] text-pretty text-sm font-normal leading-[1.68] tracking-[0.005em] text-surface-inverse-muted sm:text-base">
              Start your transparent, automated savings circle today with zero
              setup fees. Create your group, automate turn calculations, and
              invite trusted members in minutes.
            </p>

            <div className="relative z-10 mt-1 flex w-full justify-center sm:w-auto [&>div]:w-full sm:[&>div]:w-auto [&>div>a]:w-full sm:[&>div>a]:w-auto">
              <GetStartedButton
                size="lg"
                text="Start Your Group Cycle Now"
                icon={<RefreshCcw className="h-5 w-5" />}
              />
            </div>

            <div className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-surface-inverse-border pt-6">
              <div className="flex items-center gap-2 text-xs font-medium text-surface-inverse-muted sm:text-sm">
                <ShieldCheck className="h-4 w-4 shrink-0 text-teal-400/85" />
                <span>100% Shared Transparency</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-surface-inverse-muted sm:text-sm">
                <Wallet className="h-4 w-4 shrink-0 text-teal-400/85" />
                <span>Mobile Wallet Friendly</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-surface-inverse-muted sm:text-sm">
                <CalendarClock className="h-4 w-4 shrink-0 text-teal-400/85" />
                <span>Automated Turn Schedules</span>
              </div>
            </div>
          </OpticalSurface>
        </motion.div>
      </div>
    </section>
  );
}

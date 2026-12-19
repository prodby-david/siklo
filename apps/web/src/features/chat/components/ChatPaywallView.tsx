import Link from "next/link";
import { ArrowRight, CheckCircle2, Crown, LifeBuoy } from "lucide-react";
import type { SubscriptionPlanKey } from "@siklo/shared-schemas";

const PLANNED_AI_CAPABILITIES = [
  "Guided Paluwagan group drafting ready for review",
  "Turn-mode and rule explanations",
  "Contribution and payout math estimates",
] as const;

interface ChatPaywallViewProps {
  planKey: SubscriptionPlanKey;
  planLabel: string;
}

export default function ChatPaywallView({
  planKey,
  planLabel,
}: ChatPaywallViewProps) {
  return (
    <div className="flex min-h-[calc(100dvh-61px)] md:min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 lg:p-8">
      <section className="mx-auto flex w-full max-w-xl flex-col siklo-surface overflow-hidden">
        <div className="siklo-surface-anchor border-b border-surface-inverse-border p-6 sm:p-8 text-center flex flex-col items-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-sm bg-brand-gold/20 text-brand-gold border border-brand-gold/40">
            <Crown className="h-6 w-6" />
          </div>

          <h1 className="text-xl sm:text-2xl siklo-display text-surface-inverse-foreground mb-2">
            Siklo AI Assistant (Upcoming Premium)
          </h1>

          <p className="text-[13px] sm:text-sm text-surface-inverse-muted max-w-[46ch] leading-relaxed tracking-[0.005em] text-pretty">
            Planned Premium copilot for guided Paluwagan group drafting,
            turn-mode rules, and payout math estimates.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between text-xs pb-3.5 border-b border-neutral-border">
            <span className="siklo-label text-neutral-subtext">
              Current Plan
            </span>
            <span className="rounded-sm bg-surface-sunken px-2.5 py-0.5 text-[11px] font-bold text-foreground uppercase tracking-[0.06em]">
              {planKey === "FREE" ? `${planLabel} (Free)` : planLabel}
            </span>
          </div>

          <ul className="divide-y divide-neutral-border text-[13px] sm:text-sm text-foreground leading-relaxed">
            {PLANNED_AI_CAPABILITIES.map((capability) => (
              <li
                key={capability}
                className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0" />
                <span>{capability}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <Link
              href="/pricing"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-brand-accent text-brand-accent-foreground text-xs sm:text-sm font-semibold shadow-accent hover:bg-brand-accent-hover transition-colors cursor-pointer"
            >
              <span>View Upcoming Plans</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/assistance"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-surface-sunken border border-neutral-border text-foreground text-xs sm:text-sm font-semibold hover:border-neutral-border-strong transition-colors cursor-pointer"
            >
              <LifeBuoy className="w-4 h-4 text-neutral-subtext" />
              <span>Visit Assistance</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

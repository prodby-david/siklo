"use client";

import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck } from "lucide-react";
import { ActionRequiredBannerProps } from "../types/dashboard.types";

export default function ActionRequiredBanner({
  alerts,
}: ActionRequiredBannerProps) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="w-full space-y-2.5">
      {alerts.map((alert) => {
        const isOrganizer = alert.type === "ORGANIZER_VERIFY";
        const isPayoutConfirm = alert.type === "CONFIRM_PAYOUT";

        const Icon = isOrganizer
          ? ShieldCheck
          : isPayoutConfirm
            ? ShieldCheck
            : Clock;

        const surfaceStyle = isPayoutConfirm
          ? "border-success/30 bg-success-bg/65 dark:bg-success-bg/80"
          : isOrganizer
            ? "border-brand-accent/30 bg-brand-accent-soft/65 dark:bg-brand-accent-soft"
            : "border-warning/40 bg-warning-bg/75 dark:bg-warning-bg/85";

        const iconBadgeStyle = isPayoutConfirm
          ? "bg-success text-brand-accent-foreground"
          : isOrganizer
            ? "bg-brand-accent text-brand-accent-foreground"
            : "bg-warning text-primary-foreground";

        const labelTone = isPayoutConfirm
          ? "text-success"
          : isOrganizer
            ? "text-brand-accent"
            : "text-warning";

        const ctaStyle = isPayoutConfirm
          ? "bg-success text-brand-accent-foreground hover:opacity-90"
          : isOrganizer
            ? "bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent-hover"
            : "bg-brand-primary text-primary-foreground hover:opacity-90 dark:bg-brand-accent dark:text-brand-accent-foreground dark:hover:bg-brand-accent-hover";

        return (
          <div
            key={alert.id}
            className={`px-4 py-3.5 sm:px-5 sm:py-4 rounded-sm border ${surfaceStyle} flex flex-col sm:flex-row sm:items-center justify-between gap-3.5`}
          >
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div
                className={`flex items-center justify-center w-9 h-9 rounded-sm shrink-0 mt-0.5 sm:mt-0 ${iconBadgeStyle}`}
              >
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-[0.06em] ${labelTone}`}
                  >
                    Action required
                  </span>
                  <span className="h-3 w-px bg-foreground/25" aria-hidden="true" />
                  <span className="text-sm font-bold tracking-[-0.01em] text-foreground truncate">
                    {alert.title}
                  </span>
                </div>
                <p className="text-[13px] text-foreground/80 leading-relaxed text-pretty">
                  {alert.subtitle}
                </p>
              </div>
            </div>

            <Link
              href={alert.actionUrl}
              className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 self-stretch sm:self-auto rounded-sm px-4 py-2 min-h-[38px] text-xs font-semibold transition-colors ${ctaStyle}`}
            >
              <span>{alert.actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

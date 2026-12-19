"use client";

import {
  RotateCcw,
  BookOpen,
  Users,
  MessageSquare,
  History,
  LayoutDashboard,
  Wallet,
  ShieldCheck,
  SunMoon,
  FileCheck,
  Shuffle,
  BellRing,
  Bell,
  FileText,
  HandCoins,
  Megaphone,
  HelpCircle,
  LucideIcon,
} from "lucide-react";
import { FeatureItem } from "../types/features.types";

const iconMap: Record<string, LucideIcon> = {
  RotateCcw,
  BookOpen,
  Users,
  MessageSquare,
  History,
  LayoutDashboard,
  Wallet,
  ShieldCheck,
  SunMoon,
  FileCheck,
  Shuffle,
  BellRing,
  Bell,
  FileText,
  HandCoins,
  Megaphone,
};

interface FeatureCardProps {
  feature: FeatureItem;
  variant?: "default" | "dark" | "accent";
}

export default function FeatureCard({
  feature,
  variant = "default",
}: FeatureCardProps) {
  const IconComponent = iconMap[feature.iconName] || HelpCircle;
  const isDark = variant === "dark";
  const isAccent = variant === "accent";

  return (
    <div
      id={feature.id}
      className={`group relative z-10 flex h-full flex-1 scroll-mt-28 flex-col justify-between gap-5 overflow-hidden rounded-sm transition-colors duration-150 ${
        isDark
          ? "siklo-surface-anchor p-7 shadow-elevated sm:p-8"
          : isAccent
            ? "border border-brand-accent/45 bg-card p-7 sm:p-8"
            : "border border-neutral-border bg-card p-6 hover:border-neutral-border-strong"
      }`}
    >
      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex w-full items-center justify-between gap-3">
          {isDark || isAccent ? (
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-sm ${
                isDark
                  ? "bg-white/[0.08] text-teal-400"
                  : "bg-brand-accent-soft text-brand-accent"
              }`}
            >
              <IconComponent className="h-5 w-5" />
            </div>
          ) : (
            <IconComponent className="h-5 w-5 shrink-0 text-brand-accent" />
          )}

          {feature.highlightBadge && (
            <span
              className={`text-xs font-semibold ${
                isDark
                  ? "rounded-sm border border-teal-400/30 bg-teal-400/12 px-2.5 py-0.5 text-teal-200"
                  : isAccent
                    ? "rounded-sm bg-brand-accent-soft px-2.5 py-0.5 text-brand-accent"
                    : "text-neutral-subtext"
              }`}
            >
              {feature.highlightBadge}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <h3
            className={`transition-colors duration-150 ${
              isDark
                ? "siklo-display text-xl text-surface-inverse-foreground sm:text-2xl"
                : isAccent
                  ? "siklo-display text-xl font-bold text-foreground sm:text-2xl"
                  : "text-base font-bold tracking-[-0.015em] text-foreground sm:text-lg"
            }`}
          >
            {feature.title}
          </h3>
          <p
            className={`text-pretty text-sm leading-[1.65] ${
              isDark
                ? "tracking-[0.005em] text-surface-inverse-muted"
                : "text-neutral-subtext"
            }`}
          >
            {feature.description}
          </p>
        </div>
      </div>

      {(isDark || isAccent) && (
        <div
          className={`relative z-10 text-xs font-medium ${
            isDark
              ? "border-t border-surface-inverse-border pt-4 text-teal-400"
              : "border-t border-neutral-border pt-4 text-brand-accent"
          }`}
        >
          {feature.subtitle}
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { Clock, ExternalLink, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { CopyMicroButton } from "@/shared/components/delight";
import { SUPPORT_CONTACT_INFO } from "@/features/help-support/constants/help.constants";

interface SupportContactCardProps {
  variant?: "grid" | "sidebar";
}

export default function SupportContactCard({
  variant = "grid",
}: SupportContactCardProps) {
  const handleEmailCopied = () =>
    toast.success("Support email copied to clipboard!");

  if (variant === "sidebar") {
    return (
      <div className="siklo-surface-anchor relative z-10 flex flex-col gap-6 rounded-sm p-6 shadow-elevated sm:p-7">
        <div className="border-b border-surface-inverse-border pb-4">
          <h3 className="text-base font-bold tracking-tight text-surface-inverse-foreground">
            Direct Support Info
          </h3>
        </div>

        <div className="divide-y divide-surface-inverse-border">
          <div className="flex items-start gap-3.5 pb-4">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
            <div className="space-y-1">
              <span className="block text-sm font-bold text-surface-inverse-foreground">
                Customer Care Hours
              </span>
              <p className="text-xs leading-relaxed text-surface-inverse-muted">
                {SUPPORT_CONTACT_INFO.serviceHours}.{" "}
                {SUPPORT_CONTACT_INFO.averageResponseTime}.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 py-4">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <span className="block text-sm font-bold text-surface-inverse-foreground">
                Official Support Email
              </span>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`mailto:${SUPPORT_CONTACT_INFO.email}`}
                  className="block truncate font-mono text-[13px] font-semibold text-teal-300 hover:underline"
                >
                  {SUPPORT_CONTACT_INFO.email}
                </a>
                <CopyMicroButton
                  value={SUPPORT_CONTACT_INFO.email}
                  onCopied={handleEmailCopied}
                  variant="inverse"
                  size="xs"
                  title="Copy support email"
                  liveAnnouncement="Support email copied to clipboard"
                />
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-4">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
            <div className="space-y-1">
              <span className="block text-sm font-bold text-surface-inverse-foreground">
                Ledger Integrity Guarantee
              </span>
              <p className="text-xs leading-[1.68] tracking-[0.005em] text-surface-inverse-muted">
                100% shared visibility for all members with zero hidden ledger
                edits.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-surface-inverse-border pt-5">
          <span className="siklo-label text-surface-inverse-muted">
            Quick Helpful Links
          </span>
          <Link
            href="/how-it-works"
            className="inline-flex items-center justify-between py-1 text-sm font-semibold text-surface-inverse-foreground transition-colors hover:text-teal-300"
          >
            <span>Paluwagan 3-Step Rotation Guide</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal-400" />
          </Link>
          <Link
            href="/policy"
            className="inline-flex items-center justify-between py-1 text-sm font-semibold text-surface-inverse-foreground transition-colors hover:text-teal-300"
          >
            <span>Privacy &amp; Terms of Service</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal-400" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="siklo-surface-anchor flex flex-col justify-between space-y-4 rounded-sm border border-surface-inverse-border p-6">
          <div className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-surface-inverse-border bg-surface-inverse-foreground/10 text-teal-400">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h3 className="siklo-display text-base text-surface-inverse-foreground">
                Official Helpdesk Email
              </h3>
              <p className="mt-1 text-pretty text-[13px] leading-relaxed tracking-[0.005em] text-surface-inverse-muted">
                Send us inquiries, screenshots, or account requests directly.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-sm border border-surface-inverse-border bg-surface-inverse-foreground/10 p-3">
            <a
              href={`mailto:${SUPPORT_CONTACT_INFO.email}`}
              className="truncate font-mono text-xs font-medium tracking-wider text-surface-inverse-foreground hover:underline"
            >
              {SUPPORT_CONTACT_INFO.email}
            </a>
            <CopyMicroButton
              value={SUPPORT_CONTACT_INFO.email}
              onCopied={handleEmailCopied}
              variant="accent"
              size="xs"
              title="Copy email"
              liveAnnouncement="Support email copied to clipboard"
            />
          </div>
        </div>

        <div className="siklo-surface flex flex-col justify-between space-y-4 p-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-brand-accent" />
              <h3 className="text-base font-bold tracking-tight text-foreground">
                Customer Care Hours
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-neutral-subtext">
              {SUPPORT_CONTACT_INFO.serviceHours}
            </p>
          </div>

          <div className="rounded-sm bg-surface-sunken p-3 text-xs font-medium text-foreground">
            {SUPPORT_CONTACT_INFO.averageResponseTime}
          </div>
        </div>
      </div>

      <div className="siklo-surface-sunken space-y-1.5 p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-brand-accent" />
          <h4 className="text-sm font-bold text-foreground">
            Account Protection Reminder
          </h4>
        </div>
        <p className="text-xs leading-relaxed text-neutral-subtext">
          Siklo will never ask for your banking passwords, GCash MPIN, or SMS
          OTP codes.
        </p>
      </div>
    </div>
  );
}

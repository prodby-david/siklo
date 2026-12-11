import Link from "next/link";
import { Clock, Mail, ShieldCheck, ExternalLink } from "lucide-react";
import { CopyMicroButton } from "@/shared/components/delight";

export default function HelpSupportSidebarCard() {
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
              Fast Response SLA
            </span>
            <p className="text-xs leading-relaxed text-surface-inverse-muted">
              Average ticket response time under{" "}
              <span className="font-bold text-teal-300">2 hours</span> during
              Philippine business hours.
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
                href="mailto:support@siklo.ph"
                className="block truncate font-mono text-[13px] font-semibold text-teal-300 hover:underline"
              >
                support@siklo.ph
              </a>
              <CopyMicroButton
                value="support@siklo.ph"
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

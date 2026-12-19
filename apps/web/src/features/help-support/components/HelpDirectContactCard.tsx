"use client";

import { AlertCircle, Clock, ExternalLink, Mail } from "lucide-react";
import { toast } from "sonner";
import { CopyMicroButton } from "@/shared/components/delight";
import { SUPPORT_CONTACT_INFO } from "../constants/help.constants";

interface HelpDirectContactCardProps {
  registeredEmail?: string | null;
}

export default function HelpDirectContactCard({
  registeredEmail,
}: HelpDirectContactCardProps) {
  const mailtoHref = `mailto:${SUPPORT_CONTACT_INFO.email}?subject=${encodeURIComponent(
    "Siklo Support Request",
  )}`;

  return (
    <div className="relative z-10 flex flex-col gap-6 rounded-sm border border-neutral-border bg-card p-6 sm:p-8">
      <div className="space-y-2 border-b border-neutral-border pb-5">
        <h2 className="siklo-display text-xl text-foreground sm:text-2xl">
          Email Siklo Support Directly
        </h2>
        <p className="text-sm leading-relaxed text-neutral-subtext">
          Send your questions, payment verification screenshots, or account
          requests straight to our support inbox.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-sm border border-neutral-border bg-surface-sunken/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-brand-accent-soft text-brand-accent">
            <Mail className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="siklo-label block text-neutral-subtext">
              Official Support Email
            </span>
            <span className="block truncate font-mono text-sm font-semibold text-foreground">
              {SUPPORT_CONTACT_INFO.email}
            </span>
          </div>
        </div>

        <CopyMicroButton
          value={SUPPORT_CONTACT_INFO.email}
          onCopied={() => toast.success("Support email copied to clipboard!")}
          variant="subtle"
          size="sm"
          title="Copy support email"
          liveAnnouncement="Support email copied to clipboard"
        />
      </div>

      {registeredEmail && (
        <p className="text-xs leading-relaxed text-neutral-subtext">
          For faster verification, send your email from{" "}
          <span className="font-mono font-semibold text-foreground">
            {registeredEmail}
          </span>{" "}
          and include your group name.
        </p>
      )}

      <div className="flex flex-col gap-3 text-xs text-neutral-subtext">
        <div className="flex items-start gap-2.5">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
          <span>
            {SUPPORT_CONTACT_INFO.serviceHours} —{" "}
            {SUPPORT_CONTACT_INFO.averageResponseTime}.
          </span>
        </div>
        <div className="flex items-start gap-2.5 rounded-sm border border-neutral-border bg-surface-sunken/40 p-3.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
          <span>
            Please do not include banking passwords, GCash MPIN, or SMS OTP
            codes in your email.
          </span>
        </div>
      </div>

      <a
        href={mailtoHref}
        className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-brand-accent px-5 py-3 text-sm font-semibold text-brand-accent-foreground transition-[background-color,transform] duration-150 hover:bg-brand-accent-hover active:scale-[0.98] sm:w-auto sm:self-start"
      >
        <Mail className="h-4 w-4" />
        <span>Email {SUPPORT_CONTACT_INFO.email}</span>
        <ExternalLink className="h-3.5 w-3.5 opacity-85" />
      </a>
    </div>
  );
}

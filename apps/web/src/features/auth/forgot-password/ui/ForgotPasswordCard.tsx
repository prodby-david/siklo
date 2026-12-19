"use client";

import { KeyRound, Mail, ShieldCheck } from "lucide-react";
import ForgotPasswordForm from "../components/ForgotPasswordForm";
import AuthInfoPanel from "@/features/auth/shared/components/AuthInfoPanel";
import type { FeatureHighlight } from "@/features/auth/shared/types/auth-info.types";

const forgotPasswordHighlights: FeatureHighlight[] = [
  {
    icon: <KeyRound className="h-4 w-4" />,
    title: "Verified Recovery",
    description: "Support checks account ownership before resetting access.",
  },
  {
    icon: <Mail className="h-4 w-4" />,
    title: "Direct Support Email",
    description: "Reach support@siklo.ph from your registered address.",
  },
  {
    icon: <ShieldCheck className="h-4 w-4" />,
    title: "Protected Ledger",
    description: "Your savings records and cycle schedules stay untouched.",
  },
];

export default function ForgotPasswordCard() {
  return (
    <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-sm siklo-surface-elevated md:grid-cols-12">
      <AuthInfoPanel
        title="Account Recovery"
        subtitle="Need help accessing your Siklo account? Reach out to our team for manual recovery."
        highlights={forgotPasswordHighlights}
      />

      <div className="flex w-full min-w-0 flex-col justify-center gap-7 bg-card p-6 sm:p-10 md:col-span-7 lg:p-12">
        <div className="flex flex-col gap-2 text-left">
          <h1 className="text-3xl sm:text-[2rem] siklo-display text-foreground">
            Account Recovery
          </h1>
          <p className="text-sm sm:text-[15px] text-neutral-subtext leading-relaxed max-w-[42ch] text-pretty">
            If you forgot your password, contact support directly to restore
            access.
          </p>
        </div>

        <ForgotPasswordForm />
      </div>
    </div>
  );
}

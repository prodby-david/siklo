"use client";

import Link from "next/link";
import { Mail, Undo2 } from "lucide-react";

export default function ForgotPasswordForm() {
  return (
    <div className="flex flex-col gap-5">
      <div className="siklo-surface-sunken space-y-3 p-4 sm:p-5">
        <p className="text-sm font-semibold text-foreground">
          Contact Siklo Support for recovery
        </p>
        <p className="text-xs sm:text-[13px] text-neutral-subtext leading-relaxed text-pretty">
          Self-service password reset links are not yet enabled. Email our
          support team from your registered address with your full name so we
          can verify your account and help restore access.
        </p>
        <div className="rounded-sm border border-neutral-border bg-card px-3 py-2 text-xs text-foreground">
          Support email:{" "}
          <span className="font-mono font-semibold text-brand-accent">
            support@siklo.ph
          </span>
        </div>
      </div>

      <a
        href="mailto:support@siklo.ph?subject=Siklo%20Account%20Recovery%20Request"
        className="flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-brand-accent text-sm font-bold tracking-[-0.01em] text-brand-accent-foreground shadow-accent transition-colors duration-150 hover:bg-brand-accent-hover active:scale-[0.99]"
      >
        <Mail className="h-4 w-4" />
        <span>Email support@siklo.ph</span>
      </a>

      <div className="border-t border-neutral-border/80 pt-5 flex items-center justify-center sm:justify-start">
        <Link
          href="/signin"
          className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-subtext hover:text-brand-accent transition-colors"
        >
          <Undo2 className="h-4 w-4" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
}

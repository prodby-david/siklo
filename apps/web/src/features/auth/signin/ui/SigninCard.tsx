"use client";

import Link from "next/link";
import { Coins, ShieldCheck, RefreshCw } from "lucide-react";
import SigninForm from "../components/SigninForm";
import AuthInfoPanel from "@/features/auth/shared/components/AuthInfoPanel";
import type { FeatureHighlight } from "@/features/auth/shared/types/auth-info.types";

const signinHighlights: FeatureHighlight[] = [
  {
    icon: <ShieldCheck className="h-4 w-4" />,
    title: "Shared Visibility",
    description: "Every contribution and payout stays visible to the group.",
  },
  {
    icon: <RefreshCw className="h-4 w-4" />,
    title: "Clear Turn Order",
    description: "Cycle schedules and payout turns stay organized automatically.",
  },
  {
    icon: <Coins className="h-4 w-4" />,
    title: "Real-Time Progress",
    description: "Track personal and group savings milestones at a glance.",
  },
];

export default function SigninCard() {
  return (
    <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-sm siklo-surface-elevated md:grid-cols-12">
      <AuthInfoPanel
        title="Manage your funds, together."
        subtitle="Track cycle turns, contributions, and group payouts in one shared ledger."
        highlights={signinHighlights}
      />

      <div className="flex w-full min-w-0 flex-col justify-center gap-7 bg-card p-6 sm:p-10 md:col-span-7 lg:p-12">
        <div className="flex flex-col gap-2 text-left">
          <h1 className="text-3xl sm:text-[2rem] siklo-display text-foreground">
            Welcome Back
          </h1>
          <p className="text-sm sm:text-[15px] text-neutral-subtext leading-relaxed max-w-[42ch] text-pretty">
            Sign in to view your active cycles and group logs.
          </p>
        </div>

        <SigninForm />

        <div className="border-t border-neutral-border/80 pt-5 text-center sm:text-left">
          <p className="text-sm text-neutral-subtext">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-bold text-brand-accent hover:text-brand-accent-hover transition-colors hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

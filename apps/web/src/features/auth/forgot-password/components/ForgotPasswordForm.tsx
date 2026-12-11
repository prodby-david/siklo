"use client";

import Link from "next/link";
import { Mail, Undo2 } from "lucide-react";
import { Input } from "@/shared/components/inputs";
import { useForgotPassword } from "../hooks/useForgotPassword";
import { MotionPanelSwap } from "@/shared/motion";
import { CycleMilestoneSeal } from "@/shared/components/delight";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";

export default function ForgotPasswordForm() {
  const {
    register,
    errors,
    isSubmitting,
    isSubmitted,
    submittedEmail,
    handleResetForm,
    handleSubmit,
  } = useForgotPassword();

  return (
    <MotionPanelSwap panelKey={isSubmitted ? "sent" : "form"}>
        {isSubmitted ? (
          <div className="flex flex-col items-start text-left gap-6 py-2">
            <CycleMilestoneSeal size={42} tone="accent" variant="complete" />

            <div className="flex flex-col gap-2">
              <h2 className="text-2xl siklo-display text-foreground">
                Check your email
              </h2>
              <p className="text-sm text-neutral-subtext leading-relaxed max-w-[42ch] text-pretty">
                We sent a reset link to{" "}
                <span className="font-mono text-[13px] font-medium text-foreground">
                  {submittedEmail}
                </span>
                . Follow the link in your inbox to continue.
              </p>
            </div>

            <div className="flex flex-col w-full gap-2.5 pt-1">
              <Link
                href="/signin"
                className="flex h-11 w-full items-center justify-center rounded-sm bg-brand-accent text-sm font-bold tracking-[-0.01em] text-brand-accent-foreground shadow-accent transition-colors duration-150 hover:bg-brand-accent-hover active:scale-[0.99]"
              >
                Return to Sign In
              </Link>

              <button
                type="button"
                onClick={handleResetForm}
                className="w-full flex h-11 items-center justify-center rounded-sm border border-neutral-border bg-card hover:border-neutral-border-strong hover:bg-surface-sunken/60 text-sm font-semibold text-foreground transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.99] cursor-pointer"
              >
                Try another email
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Input
              label="email"
              labelText="Email Address"
              placeholder="juan@example.com"
              register={register}
              errors={errors}
              icon={<Mail className="h-4 w-4" />}
              type="email"
            />

            <Button
              type="submit"
              variant="brand"
              size="lg"
              disabled={isSubmitting}
              className="mt-1 w-full"
            >
              <ActionStateLabel
                state={isSubmitting ? "loading" : "idle"}
                idleLabel="Send Reset Instructions"
                loadingLabel="Sending instructions..."
              />
            </Button>

            <div className="border-t border-neutral-border/80 pt-5 flex items-center justify-center sm:justify-start">
              <Link
                href="/signin"
                className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-subtext hover:text-brand-accent transition-colors"
              >
                <Undo2 className="h-4 w-4" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </form>
        )}
      </MotionPanelSwap>
  );
}

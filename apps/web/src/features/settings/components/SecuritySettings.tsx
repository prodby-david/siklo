"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, KeyRound, ShieldCheck } from "lucide-react";
import { PasswordInput } from "@/shared/components/inputs";
import { Button } from "@/shared/components/ui/button";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { SIKLO_SPRING } from "@/shared/motion";
import useSecuritySettings from "../hooks/useSecuritySettings";

export default function SecuritySettings() {
  const [twoFactor, setTwoFactor] = useState(false);

  const { register, handleSubmit, isSubmitting } = useSecuritySettings();

  return (
    <div className="space-y-7 max-w-2xl">
      <div className="border-b border-neutral-border pb-4">
        <h3 className="text-base sm:text-lg siklo-display text-foreground">
          Login & Security
        </h3>
        <p className="text-xs sm:text-sm text-neutral-subtext mt-1">
          Manage your password and secure your account access.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <PasswordInput
          id="currentPassword"
          labelText="Current Password"
          icon={<Lock className="w-4 h-4 text-brand-accent" />}
          {...register("currentPassword")}
        />

        <PasswordInput
          id="newPassword"
          labelText="New Password"
          icon={<KeyRound className="w-4 h-4 text-brand-accent" />}
          {...register("newPassword")}
        />

        <PasswordInput
          id="confirmPassword"
          labelText="Confirm New Password"
          icon={<KeyRound className="w-4 h-4 text-brand-accent" />}
          {...register("confirmNewPassword")}
        />

        <div className="pt-2 flex items-center gap-3">
          <Button
            type="submit"
            variant="brand"
            disabled={isSubmitting}
            className="px-6 text-xs sm:text-sm"
          >
            <ActionStateLabel
              state={isSubmitting ? "loading" : "idle"}
              idleLabel="Update Password"
              loadingLabel="Updating..."
            />
          </Button>
        </div>
      </form>

      <div className="border-t border-neutral-border pt-6">
        <div className="flex items-center justify-between gap-4 siklo-surface-sunken p-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-accent shrink-0" />
              <h4 className="text-sm font-bold text-foreground">
                Two-Factor Authentication (2FA)
              </h4>
            </div>
            <p className="text-xs text-neutral-subtext leading-relaxed">
              Require an authenticator code when signing in.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-label="Two-Factor Authentication (2FA)"
            aria-checked={twoFactor}
            onClick={() => setTwoFactor(!twoFactor)}
            className={`w-11 h-6 shrink-0 flex items-center rounded-sm p-1 cursor-pointer transition-[background-color,transform] duration-150 active:scale-[0.96] ${
              twoFactor
                ? "bg-brand-accent"
                : "bg-neutral-border-strong"
            }`}
          >
            <motion.span
              animate={{ x: twoFactor ? 20 : 0 }}
              transition={SIKLO_SPRING.snappy}
              className="h-4 w-4 rounded-sm bg-card shadow-xs"
            />
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Lock, KeyRound } from "lucide-react";
import { PasswordInput } from "@/shared/components/inputs";
import { Button } from "@/shared/components/ui/button";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import useSecuritySettings from "../hooks/useSecuritySettings";

export default function SecuritySettings() {
  const { register, errors, handleSubmit, isSubmitting } =
    useSecuritySettings();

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
          label="currentPassword"
          labelText="Current Password"
          icon={<Lock className="w-4 h-4 text-brand-accent" />}
          register={register}
          errors={errors}
        />

        <PasswordInput
          label="newPassword"
          labelText="New Password"
          icon={<KeyRound className="w-4 h-4 text-brand-accent" />}
          register={register}
          errors={errors}
        />

        <PasswordInput
          label="confirmNewPassword"
          labelText="Confirm New Password"
          icon={<KeyRound className="w-4 h-4 text-brand-accent" />}
          register={register}
          errors={errors}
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
    </div>
  );
}

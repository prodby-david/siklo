"use client";

import Link from "next/link";
import {
  Mail,
  Phone,
  Edit3,
  Fingerprint,
  Award,
  Crown,
} from "lucide-react";
import { resolveSubscriptionPlanKey } from "@siklo/shared-schemas";
import {
  formatPlanGroupLimit,
  formatPlanMemberLimit,
  getPlanDisplayLabel,
} from "@/shared/utils/subscriptionPlan.utils";
import useProfileSettings from "../hooks/useProfileSettings";
import ProfileEditSheet from "./ProfileEditSheet";
import { Button } from "@/shared/components/ui/button";
import { CopyMicroButton } from "@/shared/components/delight";
import UserAvatar from "@/shared/components/avatar/UserAvatar";
import { toast } from "sonner";

export default function ProfileSettings() {
  const {
    user,
    handleSubmit,
    register,
    avatarUrl,
    isEmailChanged,
    handleAvatarChange,
    errors,
    isSubmitting,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
  } = useProfileSettings();

  const planKey = resolveSubscriptionPlanKey(user?.subscriptionPlan);
  const planDisplayName = getPlanDisplayLabel(planKey);

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="siklo-surface-anchor rounded-sm border border-surface-inverse-border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <UserAvatar
            src={user?.avatarUrl}
            name={user?.name}
            alt={user?.name || "Account avatar"}
            className="h-14 w-14 border border-surface-inverse-border"
          />
          <div className="min-w-0 space-y-1">
            <h3 className="text-lg sm:text-xl siklo-display text-surface-inverse-foreground truncate">
              {user?.name || "Account User"}
            </h3>
            <div className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <p className="siklo-label text-surface-inverse-muted">
                {planDisplayName} TIER
              </p>
            </div>
          </div>
        </div>

        <Button
          onClick={openDrawer}
          variant="brand"
          className="cursor-pointer rounded-sm px-4 py-2.5 text-xs font-bold w-full sm:w-auto shrink-0"
        >
          <Edit3 className="w-4 h-4" />
          <span>Edit Profile</span>
        </Button>
      </div>

      <div className="divide-y divide-neutral-border border-y border-neutral-border">
        <div className="flex items-center justify-between gap-3 text-xs py-3.5">
          <div className="flex items-center gap-2.5 text-neutral-subtext shrink-0">
            <Fingerprint className="w-4 h-4 text-brand-accent shrink-0" />
            <span className="font-semibold">User ID</span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono font-medium tracking-wider text-foreground text-xs bg-surface-sunken px-2.5 py-1 rounded-sm border border-neutral-border truncate">
              {user?.id || "Not set"}
            </span>
            {user?.id && (
              <CopyMicroButton
                value={user.id}
                onCopied={() => toast.success("User ID copied to clipboard!")}
                variant="subtle"
                size="xs"
                title="Copy User ID"
                liveAnnouncement="User ID copied to clipboard"
              />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs py-3.5">
          <div className="flex items-center gap-2.5 text-neutral-subtext shrink-0">
            <Mail className="w-4 h-4 text-brand-accent shrink-0" />
            <span className="font-semibold">Email Address</span>
          </div>
          <span className="font-semibold text-foreground truncate">
            {user?.email || "Not set"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs py-3.5">
          <div className="flex items-center gap-2.5 text-neutral-subtext shrink-0">
            <Phone className="w-4 h-4 text-brand-accent shrink-0" />
            <span className="font-semibold">Contact Number</span>
          </div>
          <span className="font-semibold text-foreground siklo-tabular">
            {user?.contactNumber || "Not set"}
          </span>
        </div>
      </div>

      <div className="siklo-surface-sunken overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-neutral-border">
          <div className="flex items-center gap-2.5">
            <Crown className="w-4 h-4 text-brand-gold shrink-0" />
            <h4 className="text-sm font-bold tracking-[-0.015em] text-foreground">
              Subscription Plan
            </h4>
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-bold uppercase tracking-[0.06em] bg-card text-foreground border border-neutral-border">
              {planDisplayName}
            </span>
          </div>

          {planKey !== "PREMIUM" && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="inline-flex items-center px-2.5 py-1 rounded-sm text-[11px] font-semibold border border-neutral-border bg-card text-neutral-subtext">
                Plan upgrades coming soon
              </span>
              <Link
                href="/pricing"
                className="inline-flex items-center px-2.5 py-1 rounded-sm text-[11px] font-semibold border border-neutral-border bg-card text-brand-accent hover:border-brand-accent/60 transition-colors"
              >
                View Plans
              </Link>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 divide-x divide-neutral-border bg-card">
          <div className="p-4 sm:px-5">
            <span className="siklo-label text-neutral-subtext block">
              Max Members
            </span>
            <span className="text-base font-bold text-foreground siklo-tabular mt-1 block">
              {formatPlanMemberLimit(planKey)}
            </span>
          </div>
          <div className="p-4 sm:px-5">
            <span className="siklo-label text-neutral-subtext block">
              Active Circles
            </span>
            <span className="text-base font-bold text-foreground siklo-tabular mt-1 block">
              {formatPlanGroupLimit(planKey)}
            </span>
          </div>
        </div>
      </div>

      <ProfileEditSheet
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        onSubmit={handleSubmit}
        register={register}
        errors={errors}
        isSubmitting={isSubmitting}
        isEmailChanged={isEmailChanged}
        avatarUrl={avatarUrl}
        userName={user?.name}
        onAvatarChange={handleAvatarChange}
      />
    </div>
  );
}

import Link from "next/link";
import { ChevronRight, Crown, CheckCircle2 } from "lucide-react";
import { resolveSubscriptionPlanKey } from "@siklo/shared-schemas";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import UserAvatar from "@/shared/components/avatar/UserAvatar";
import { getPlanDisplayLabel } from "@/shared/utils/subscriptionPlan.utils";

interface SidebarUserProfileProps {
  onNavigate?: () => void;
}

export default function SidebarUserProfile({ onNavigate }: SidebarUserProfileProps) {
  const { data: user, isLoading } = useGetCurrentName();

  const displayName = user?.name || "Member";
  const displayEmail = user?.email || "";
  const plan = resolveSubscriptionPlanKey(user?.subscriptionPlan);
  const planLabel = getPlanDisplayLabel(plan);

  return (
    <Link
      href="/settings"
      onClick={onNavigate}
      className="group flex items-center justify-between p-2.5 rounded-sm bg-card border border-sidebar-border hover:border-brand-accent/50 transition-colors duration-150 cursor-pointer"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <UserAvatar
          src={user?.avatarUrl}
          name={displayName}
          size="md"
          className="border border-brand-accent/30"
        />

        <div className="min-w-0 flex-1 space-y-0.5">
          <span className="text-xs font-bold text-foreground truncate block group-hover:text-brand-accent transition-colors">
            {displayName}
          </span>
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                plan === "PREMIUM"
                  ? "bg-brand-gold-soft/80 text-brand-gold"
                  : plan === "PRO"
                    ? "bg-brand-accent-soft text-brand-accent"
                    : "bg-surface-sunken text-neutral-subtext"
              }`}
            >
              {plan === "PREMIUM" && <Crown className="w-2.5 h-2.5" />}
              {plan === "PRO" && <CheckCircle2 className="w-2.5 h-2.5" />}
              <span>{planLabel}</span>
            </span>
            <span className="text-[11px] text-neutral-subtext truncate min-w-0">
              {isLoading ? "Loading..." : displayEmail || "Active Saver"}
            </span>
          </div>
        </div>
      </div>

      <ChevronRight className="w-4 h-4 text-neutral-subtext group-hover:text-brand-accent group-hover:translate-x-0.5 transition-transform shrink-0" />
    </Link>
  );
}

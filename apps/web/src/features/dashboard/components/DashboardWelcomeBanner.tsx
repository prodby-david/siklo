import CreateGroupButton from "@/features/groups/components/buttons/CreateGroup";
import JoinGroupModal from "@/features/groups/components/modals/JoinGroupModal";
import { timeGreeting } from "@/shared/utils/greetings";
import { DashboardWelcomeBannerProps } from "../types/dashboard.types";

export default function DashboardWelcomeBanner({
  firstName,
}: DashboardWelcomeBannerProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-border">
      <div className="space-y-1 text-left">
        <h1 className="text-2xl sm:text-3xl siklo-display text-foreground">
          {timeGreeting()}, <span className="text-brand-accent">{firstName}</span>
        </h1>
        <p className="text-xs sm:text-sm text-neutral-subtext text-pretty">
          Track your active circles, upcoming contributions, and scheduled payouts at a glance.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
        <JoinGroupModal />
        <CreateGroupButton />
      </div>
    </div>
  );
}

"use client";

import TotalSavingsCard from "../components/cards/TotalSavingsCard";
import NextPayoutCard from "../components/cards/NextPayoutCard";
import ActiveGroupsCard from "../components/cards/ActiveGroupsCard";
import ActiveCycleSection from "../sections/ActiveCycleSection";
import DashboardSkeleton from "../components/skeletons/DashboardSkeleton";
import { useDashboardData } from "../hooks/useDashboardData";
import DashboardWelcomeBanner from "../components/DashboardWelcomeBanner";
import ActionRequiredBanner from "../components/ActionRequiredBanner";
import OrganizerActionCenter from "../components/organizer/OrganizerActionCenter";
import RotationAgendaList from "../components/agenda/RotationAgendaList";
import SavingsFlowCard from "../components/cards/SavingsFlowCard";
import DashboardActivityFeed from "../components/activity/DashboardActivityFeed";
import DashboardOnboardingCard from "../components/onboarding/DashboardOnboardingCard";
import {
  RevealSection,
  StaggerReveal,
  StaggerRevealItem,
} from "@/shared/motion";

export default function DashboardUI() {
  const {
    firstName,
    isLoading,
    stats,
    alerts,
    organizerTasks,
    agenda,
    healthStats,
    activities,
  } = useDashboardData();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const hasActiveCircles = stats.activeGroupsCount > 0;

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto">
      <DashboardWelcomeBanner firstName={firstName} />

      {!hasActiveCircles ? (
        <DashboardOnboardingCard />
      ) : (
        <>
          <ActionRequiredBanner alerts={alerts} />

          <OrganizerActionCenter tasks={organizerTasks} />

          <StaggerReveal
            immediate
            className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-12"
          >
            <StaggerRevealItem className="min-w-0 md:col-span-2 xl:col-span-5">
              <NextPayoutCard
                expectedAmount={stats.nextPayoutAmount}
                expectedDate={stats.nextPayoutDate}
                groupName={stats.nextPayoutGroupName}
                groupId={stats.nextPayoutGroupId}
              />
            </StaggerRevealItem>
            <StaggerRevealItem className="min-w-0 xl:col-span-4">
              <ActiveGroupsCard
                count={stats.activeGroupsCount}
                nextContributionAmount={stats.nextContributionAmount}
                groupName={stats.dueGroupName}
                groupId={stats.dueGroupId}
                nearestDueDate={stats.nearestDueDate}
                paymentStatus={stats.dueContributionStatus}
                daysOverdue={stats.dueDaysOverdue}
              />
            </StaggerRevealItem>
            <StaggerRevealItem className="min-w-0 xl:col-span-3">
              <TotalSavingsCard
                totalPayoutPool={stats.totalPayoutPool}
                totalMonthlyContributions={stats.totalMonthlyContributions}
                perTurnContribution={stats.perTurnContribution}
                primaryBillingCycle={stats.primaryBillingCycle}
                activeGroupsCount={stats.activeGroupsCount}
              />
            </StaggerRevealItem>
          </StaggerReveal>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
            <RevealSection className="flex min-w-0 flex-col gap-6 xl:col-span-7">
              <RotationAgendaList agenda={agenda} />
              <ActiveCycleSection />
            </RevealSection>

            <RevealSection
              delay={0.06}
              className="flex min-w-0 flex-col gap-6 xl:col-span-5"
            >
              <SavingsFlowCard stats={healthStats} />
              <DashboardActivityFeed activities={activities} />
            </RevealSection>
          </div>
        </>
      )}
    </div>
  );
}


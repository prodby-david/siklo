"use client";

import type { ReactNode } from "react";
import DashboardClientLayout from "@/features/dashboard/layout/DashboardClientLayout";
import { useAuthGuard } from "@/features/auth/shared/hooks/useAuthGuard";
import Loader from "@/shared/components/loader/Loader";
import { Button } from "@/shared/components/ui/button";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { isAuthenticated, isPending, isError, isUnauthorized, refetch } =
    useAuthGuard();

  if (isPending) {
    return <Loader text="Loading workspace..." />;
  }

  if (isUnauthorized) {
    return null;
  }

  if (isError && !isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
        <div className="siklo-surface-elevated max-w-md space-y-4 p-6">
          <h1 className="text-lg font-bold text-foreground">
            Unable to verify your session
          </h1>
          <p className="text-sm text-neutral-subtext">
            We could not reach the server. Check your connection and try again.
          </p>
          <Button type="button" variant="brand" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <DashboardClientLayout>{children}</DashboardClientLayout>;
}

import Skeleton from "@/shared/components/loader/Skeleton";

export default function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="flex flex-col gap-6 w-full max-w-7xl mx-auto"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-neutral-border pb-5">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56 sm:w-72" />
          <Skeleton className="h-4 w-64 sm:w-80" />
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-12">
        <div className="siklo-surface-anchor flex min-w-0 flex-col justify-between gap-4 rounded-sm p-6 md:col-span-2 xl:col-span-5">
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-32 bg-white/10" />
            <Skeleton className="h-10 w-44 bg-white/15" />
          </div>
          <Skeleton className="h-4 w-48 bg-white/10" />
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-sm border border-neutral-border bg-card p-6 xl:col-span-4">
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-9 w-36" />
          </div>
          <Skeleton className="h-9 w-full" />
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-sm border border-neutral-border bg-card p-6 xl:col-span-3">
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-9 w-32" />
          </div>
          <Skeleton className="h-4 w-28" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-7">
          <div className="rounded-sm border border-neutral-border bg-card p-5 space-y-4">
            <Skeleton className="h-5 w-40" />
            <div className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6 xl:col-span-5">
          <div className="rounded-sm border border-neutral-border bg-card p-5 space-y-4">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-16 w-full" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

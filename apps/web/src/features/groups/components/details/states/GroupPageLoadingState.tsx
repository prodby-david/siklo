import Skeleton from "@/shared/components/loader/Skeleton";

export default function GroupPageLoadingState() {
  return (
    <main
      role="status"
      aria-label="Loading circle details"
      className="min-h-screen flex-1 bg-background p-4 sm:p-6 lg:p-8"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="siklo-surface-anchor rounded-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-6 w-24 bg-white/15" />
            <Skeleton className="h-6 w-28 bg-white/10" />
          </div>
          <Skeleton className="h-9 w-64 sm:w-80 bg-white/15" />
          <div className="flex flex-wrap gap-3 pt-2">
            <Skeleton className="h-11 w-40 bg-white/15" />
            <Skeleton className="h-11 w-32 bg-white/10" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Skeleton className="h-28 w-full xl:col-span-4" />
          <Skeleton className="h-28 w-full xl:col-span-8" />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="rounded-sm border border-neutral-border bg-card p-5 space-y-3 xl:col-span-5">
            <Skeleton className="h-5 w-36" />
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-14 w-full" />
            ))}
          </div>
          <div className="rounded-sm border border-neutral-border bg-card p-6 space-y-5 xl:col-span-7">
            <div className="flex items-center gap-3.5">
              <Skeleton className="h-13 w-13 shrink-0" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    </main>
  );
}

import Skeleton from "@/shared/components/loader/Skeleton";

export default function GroupLogsSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading activity logs"
      className="min-h-screen flex-1 bg-background p-4 sm:p-6 lg:p-8"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-7 w-52" />
        </div>

        <div className="rounded-sm border border-neutral-border bg-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-border pb-4">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-6 w-20" />
          </div>
          <div className="space-y-4">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <Skeleton className="h-7 w-7 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-36" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

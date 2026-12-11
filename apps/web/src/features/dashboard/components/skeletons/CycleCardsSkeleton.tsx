import Skeleton from "@/shared/components/loader/Skeleton";

export default function CycleCardsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading active cycles"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      {[0, 1].map((item) => (
        <div
          key={item}
          className="flex flex-col gap-4 rounded-sm border border-neutral-border bg-card p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="h-12 w-full" />
          <div className="space-y-2">
            <Skeleton className="h-2 w-full" />
            <div className="flex justify-between">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

import Skeleton from "@/shared/components/loader/Skeleton";

export default function ChatSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading assistant"
      className="flex flex-col h-[calc(100dvh-61px)] md:h-screen w-full bg-card overflow-hidden"
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-neutral-border bg-card px-4 py-3.5 sm:px-6 md:px-8">
        <Skeleton className="h-9 w-9 shrink-0" />
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-44" />
        </div>
      </div>

      <div className="flex-1 bg-background p-4 sm:p-6 md:p-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 py-10">
          <Skeleton className="h-14 w-14" />
          <Skeleton className="h-7 w-72" />
          <Skeleton className="h-4 w-60" />
          <div className="grid w-full grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

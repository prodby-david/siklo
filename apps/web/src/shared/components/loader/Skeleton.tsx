import { cn } from "@/shared/lib/utils";
import type { SkeletonProps } from "@/shared/types/loader.types";

export default function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-sm siklo-shimmer", className)}
    />
  );
}

import { CheckCircle2 } from "lucide-react";
import type { AboutCardProps } from "../types/about.types";

export default function AboutCard({ item }: AboutCardProps) {
  return (
    <div className="flex flex-col gap-2.5 p-6 transition-colors duration-150 hover:bg-surface-sunken/40 sm:p-7">
      <div className="flex items-center gap-2.5">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-accent" />
        <h3 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
          {item.title}
        </h3>
      </div>
      <p className="text-sm font-normal leading-relaxed text-neutral-subtext">
        {item.description}
      </p>
    </div>
  );
}

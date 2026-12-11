import { LucideIcon } from "lucide-react";

interface PayoutSchemeItemProps {
  title: string;
  badge?: string;
  desc: string;
  icon: LucideIcon;
}

export default function PayoutSchemeItem({
  title,
  badge,
  desc,
  icon: Icon,
}: PayoutSchemeItemProps) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-2.5 px-6 py-6 transition-colors duration-150 hover:bg-surface-sunken/40 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <Icon className="h-4 w-4 shrink-0 text-brand-accent" />
          <h4 className="text-base font-bold leading-snug text-foreground">
            {title}
          </h4>
        </div>
        {badge && (
          <span className="shrink-0 text-xs font-medium text-neutral-subtext">
            {badge}
          </span>
        )}
      </div>
      <p className="text-sm font-normal leading-relaxed text-neutral-subtext">
        {desc}
      </p>
    </div>
  );
}

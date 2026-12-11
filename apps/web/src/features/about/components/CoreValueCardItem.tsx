import {
  ShieldCheck,
  Zap,
  Users,
  Lock,
  Eye,
  RotateCw,
  type LucideIcon,
} from "lucide-react";
import type { CoreValueCardItemProps } from "../types/about.types";

const ICON_MAP: Record<string, LucideIcon> = {
  ShieldCheck,
  Zap,
  Users,
  Lock,
  Eye,
  RotateCw,
};

export default function CoreValueCardItem({ item }: CoreValueCardItemProps) {
  const IconComponent = ICON_MAP[item.iconName] || ShieldCheck;

  return (
    <div className="flex w-full flex-col justify-between gap-6">
      <div className="flex flex-col gap-4">
        <IconComponent className="h-5 w-5 text-brand-accent" />

        <div className="flex flex-col gap-2">
          <h3 className="font-heading text-lg font-bold tracking-[-0.02em] text-foreground sm:text-xl">
            {item.title}
          </h3>
          <p className="text-pretty text-sm font-normal leading-[1.65] text-neutral-subtext">
            {item.description}
          </p>
        </div>
      </div>

      <span className="siklo-label text-brand-accent">
        {item.highlightText}
      </span>
    </div>
  );
}

import type { TrustCardItemProps } from "../types/about.types";
import getIcon from "../utils/getIcon";

interface ExtendedTrustCardItemProps extends TrustCardItemProps {
  featured?: boolean;
}

export default function TrustCardItem({
  item,
  featured = false,
}: ExtendedTrustCardItemProps) {
  return (
    <div
      className={`flex h-full flex-col justify-between gap-4 rounded-sm p-6 transition-colors duration-150 sm:p-7 ${
        featured
          ? "siklo-surface-anchor shadow-elevated"
          : "border border-neutral-border bg-card hover:border-neutral-border-strong"
      }`}
    >
      {featured ? (
        <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-white/[0.08]">
          {getIcon(item.id, "text-teal-400")}
        </div>
      ) : (
        getIcon(item.id, "text-brand-accent")
      )}

      <div className="flex flex-col gap-2">
        <h3
          className={`font-heading tracking-[-0.02em] ${
            featured
              ? "text-xl font-extrabold text-surface-inverse-foreground sm:text-2xl"
              : "text-base font-bold text-foreground sm:text-lg"
          }`}
        >
          {item.title}
        </h3>
        <p
          className={`text-pretty text-sm font-normal leading-[1.65] ${
            featured
              ? "max-w-[56ch] tracking-[0.005em] text-surface-inverse-muted"
              : "text-neutral-subtext"
          }`}
        >
          {item.description}
        </p>
      </div>
    </div>
  );
}

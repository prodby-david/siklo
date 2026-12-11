import { OpticalSurface } from "@/shared/components/overdrive";
import type { AuthInfoPanelProps } from "../types/auth-info.types";

export type {
  FeatureHighlight,
  AuthInfoPanelProps,
} from "../types/auth-info.types";

export default function AuthInfoPanel({
  title,
  subtitle,
  highlights,
}: AuthInfoPanelProps) {
  return (
    <aside className="hidden min-w-0 md:col-span-5 md:flex">
      <OpticalSurface
        tone="anchor"
        borderHighlight={false}
        spotlightSize={460}
        className="flex flex-1 min-w-0 flex-col justify-center gap-8 border-r border-surface-inverse-border p-8 lg:p-11 siklo-surface-anchor"
      >
        <div className="flex flex-col gap-3">
          <h2 className="text-2xl lg:text-[2rem] siklo-display text-surface-inverse-foreground">
            {title}
          </h2>
          <p className="text-sm leading-[1.65] tracking-[0.005em] text-surface-inverse-muted max-w-[38ch] text-pretty">
            {subtitle}
          </p>
        </div>

        <ul className="divide-y divide-surface-inverse-border/70">
          {highlights.map((item, index) => (
            <li
              key={index}
              className="flex gap-3.5 items-start py-4 first:pt-0 last:pb-0"
            >
              <span className="mt-0.5 text-teal-400 shrink-0">{item.icon}</span>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-sm font-semibold tracking-[0.005em] text-surface-inverse-foreground">
                  {item.title}
                </h3>
                <p className="text-[13px] leading-[1.55] tracking-[0.005em] text-surface-inverse-muted text-pretty">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </OpticalSurface>
    </aside>
  );
}

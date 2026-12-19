import { cn } from "@/shared/lib/utils";
import type { OdometerNumberProps } from "./overdrive.types";

export function OdometerNumber({
  value,
  prefix = "",
  suffix = "",
  prefixClassName,
  suffixClassName,
  locale = "en-PH",
  minimumFractionDigits = 0,
  maximumFractionDigits = 0,
  className,
}: OdometerNumberProps) {
  const safeValue = Number.isFinite(value) ? value : 0;
  const formattedNumber = new Intl.NumberFormat(locale, {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(safeValue);

  const resolvedPrefixClass = cn(
    prefix === "₱" && "siklo-currency",
    prefixClassName,
  );

  return (
    <span
      className={cn(
        "font-sans siklo-tabular inline-flex items-baseline",
        className,
      )}
    >
      {prefix && <span className={resolvedPrefixClass}>{prefix}</span>}
      {formattedNumber}
      {suffix && <span className={suffixClassName}>{suffix}</span>}
    </span>
  );
}

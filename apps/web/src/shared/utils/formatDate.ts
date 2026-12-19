const RELATIVE_TIME_FORMATTER = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

const RELATIVE_TIME_UNITS: Array<[Intl.RelativeTimeFormatUnit, number, number]> =
  [
    ["minute", 60, 3_570],
    ["hour", 3_600, 84_600],
    ["day", 86_400, 2_548_800],
    ["month", 2_592_000, 30_240_000],
  ];

export function formatRelativeDate(date: Date | string): string {
  const target = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(target.getTime())) {
    return "";
  }

  const diffSeconds = Math.round((target.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  if (absSeconds < 45) {
    return diffSeconds <= 0
      ? "less than a minute ago"
      : "in less than a minute";
  }

  for (const [unit, divisor, limit] of RELATIVE_TIME_UNITS) {
    if (absSeconds < limit) {
      return RELATIVE_TIME_FORMATTER.format(
        Math.round(diffSeconds / divisor),
        unit,
      );
    }
  }

  return RELATIVE_TIME_FORMATTER.format(
    Math.round(diffSeconds / 31_536_000),
    "year",
  );
}

export default function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime12h(date: Date | string) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

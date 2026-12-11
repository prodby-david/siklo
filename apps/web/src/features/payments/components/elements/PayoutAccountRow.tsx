import type { LucideIcon } from "lucide-react";
import { CopyMicroButton } from "@/shared/components/delight";

interface PayoutAccountRowProps {
  accountKey: string;
  label: string;
  value: string;
  accountName?: string | null;
  icon: LucideIcon;
  iconClassName: string;
  copiedKey: string | null;
  onCopy: (value: string, accountKey: string) => void;
}

export default function PayoutAccountRow({
  accountKey,
  label,
  value,
  accountName,
  icon: AccountIcon,
  iconClassName,
  copiedKey,
  onCopy,
}: PayoutAccountRowProps) {
  const isCopied = copiedKey === accountKey;

  return (
    <div className="flex items-center justify-between gap-2 rounded-sm border border-neutral-border bg-card p-2.5 text-xs">
      <div className="flex min-w-0 items-center gap-2.5">
        <AccountIcon className={`h-4 w-4 shrink-0 ${iconClassName}`} />
        <div className="min-w-0 truncate">
          <span className="block truncate font-mono font-semibold tracking-wide text-foreground siklo-tabular">
            {label}: {value}
          </span>
          {accountName && (
            <span className="block truncate text-[11px] text-neutral-subtext">
              {accountName}
            </span>
          )}
        </div>
      </div>
      <CopyMicroButton
        copied={isCopied}
        onCopy={() => onCopy(value, accountKey)}
        variant="subtle"
        size="xs"
        liveAnnouncement={`${label} account details copied`}
      />
    </div>
  );
}

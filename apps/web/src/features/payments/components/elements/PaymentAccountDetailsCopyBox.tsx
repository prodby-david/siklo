import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CopyMicroButton } from "@/shared/components/delight";
import { PaymentAccountDetailsCopyBoxProps } from "../../types/payment.types";

export default function PaymentAccountDetailsCopyBox({
  details,
}: PaymentAccountDetailsCopyBoxProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  if (!details || !details.trim()) return null;

  const lines = details.split("\n").filter((line) => line.trim().length > 0);

  const copyNumber = (text: string, key: string) => {
    const numbersOnly = text.replace(/\D/g, "");
    const toCopy = numbersOnly || text;
    navigator.clipboard.writeText(toCopy);
    setCopiedKey(key);
    toast.success(`Copied: ${toCopy}`);
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="min-w-0 max-w-full space-y-2 rounded-sm border border-neutral-border bg-surface-sunken/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-foreground">
          Organizer Account Details
        </span>
        {lines.length > 1 && (
          <CopyMicroButton
            copied={copiedKey === "all"}
            onCopy={() => copyNumber(details, "all")}
            label="Copy All"
            copiedLabel="Copied"
            variant="ghost"
            size="xs"
            className="h-auto px-1 py-0.5"
            liveAnnouncement="All organizer account details copied"
          />
        )}
      </div>

      <div className="space-y-1.5">
        {lines.map((line, index) => {
          const numbersOnly = line.replace(/\D/g, "");
          const lineKey = `line-${index}`;
          const isCopied = copiedKey === lineKey;

          return (
            <div
              key={index}
              className="flex min-w-0 max-w-full items-center justify-between gap-2 rounded-sm border border-neutral-border/80 bg-card px-3 py-2 font-mono text-xs font-medium tracking-wide text-foreground siklo-tabular"
            >
              <span className="min-w-0 truncate">{line}</span>
              {numbersOnly && (
                <CopyMicroButton
                  copied={isCopied}
                  onCopy={() => copyNumber(numbersOnly, lineKey)}
                  variant="subtle"
                  size="xs"
                  liveAnnouncement="Account number copied"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { Share2 } from "lucide-react";
import type { PolicyToolbarProps } from "../types/policy.types";

export default function PolicyToolbar({ onShare }: PolicyToolbarProps) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onShare}
        className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-neutral-border bg-card px-4 py-2.5 text-xs font-bold text-foreground transition-colors hover:border-brand-accent hover:text-brand-accent sm:text-sm"
        title="Share Link"
      >
        <Share2 className="h-4 w-4 text-brand-accent" />
        <span>Share Link</span>
      </button>
    </div>
  );
}

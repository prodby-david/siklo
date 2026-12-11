import { Quote } from "lucide-react";

export default function GroupHeroWisdomQuoteCard() {
  return (
    <div className="flex w-full flex-col gap-2.5">
      <span className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.02em] text-brand-gold">
        <Quote className="h-4 w-4 text-brand-gold" /> Financial Wisdom
      </span>
      <p className="text-pretty text-sm font-medium italic leading-relaxed tracking-[0.005em] text-surface-inverse-foreground">
        &quot;Do not save what is left after spending, but spend what is left after saving.&quot;
      </p>
      <span className="text-right text-xs font-semibold tracking-[0.01em] text-surface-inverse-muted">
        Warren Buffett
      </span>
    </div>
  );
}

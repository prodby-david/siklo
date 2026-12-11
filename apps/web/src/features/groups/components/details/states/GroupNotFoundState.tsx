import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EmptyCycleMotif } from "@/shared/components/delight";

export default function GroupNotFoundState() {
  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-background p-6 md:p-10">
      <div className="flex max-w-md flex-col items-center space-y-4 rounded-sm border border-neutral-border bg-card p-8 text-center">
        <EmptyCycleMotif variant="circle" size="md" />
        <div className="space-y-1.5">
          <p className="siklo-display text-xl text-foreground">
            Savings circle not found
          </p>
          <p className="text-pretty text-sm leading-relaxed text-neutral-subtext">
            This paluwagan circle may have been removed, or your account is not
            listed as a member.
          </p>
        </div>
        <Link
          href="/group"
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-sm bg-brand-accent px-5 text-sm font-bold text-brand-accent-foreground transition-[background-color,transform] duration-150 hover:bg-brand-accent-hover active:scale-[0.98]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Groups
        </Link>
      </div>
    </main>
  );
}

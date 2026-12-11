import { BestPracticeItem as BestPracticeType } from "../types/howitworks.types";

interface BestPracticeItemProps {
  practice: BestPracticeType;
}

export default function BestPracticeItem({ practice }: BestPracticeItemProps) {
  return (
    <div className="flex items-start gap-4 px-6 py-5 sm:px-8">
      <span className="siklo-display siklo-tabular text-lg leading-tight text-brand-accent">
        0{practice.stepNumber}
      </span>
      <div className="flex flex-col gap-1">
        <h4 className="font-heading text-base font-bold tracking-[-0.015em] text-foreground">
          {practice.title}
        </h4>
        <p className="text-pretty text-sm font-normal leading-[1.65] text-neutral-subtext">
          {practice.description}
        </p>
      </div>
    </div>
  );
}

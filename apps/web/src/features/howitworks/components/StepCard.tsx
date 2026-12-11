import { UserPlus, ClipboardCheck, Coins } from "lucide-react";
import { HowItWorksStep } from "../types/howitworks.types";

interface StepCardProps {
  step: HowItWorksStep;
}

const getStepIcon = (stepNumber: number) => {
  const className = "h-5 w-5 text-brand-accent";
  switch (stepNumber) {
    case 1:
      return <UserPlus className={className} />;
    case 2:
      return <ClipboardCheck className={className} />;
    case 3:
      return <Coins className={className} />;
    default:
      return null;
  }
};

export const StepCard = ({ step }: StepCardProps) => {
  const IconComponent = step.icon;

  return (
    <div className="group relative z-10 flex h-full flex-1 flex-col justify-between gap-6 rounded-sm border border-neutral-border bg-card p-7 transition-colors duration-150 hover:border-neutral-border-strong sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="siklo-display siklo-tabular text-4xl leading-none tracking-[-0.035em] text-brand-accent sm:text-5xl">
          0{step.stepNumber}
        </span>
        <div className="text-neutral-subtext transition-colors duration-150 group-hover:text-brand-accent">
          {IconComponent ? (
            <IconComponent className="h-5 w-5" />
          ) : (
            getStepIcon(step.stepNumber)
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5">
        <h3 className="font-heading text-lg font-bold leading-snug tracking-[-0.02em] text-foreground sm:text-xl">
          {step.title}
        </h3>
        <p className="text-pretty text-sm font-normal leading-[1.65] text-neutral-subtext">
          {step.description}
        </p>
      </div>
    </div>
  );
};

export default StepCard;

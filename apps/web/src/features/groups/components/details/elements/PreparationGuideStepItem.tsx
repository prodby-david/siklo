import type { PreparationGuideStepItemProps } from "../../../types/group.types";

export default function PreparationGuideStepItem({
  stepNumber,
  title,
  description,
  icon,
}: PreparationGuideStepItemProps) {
  return (
    <div className="flex h-full flex-col justify-between gap-2 rounded-sm bg-surface-sunken/80 p-4">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-xs font-extrabold text-foreground siklo-tabular">
          {stepNumber}. {title}
        </span>
      </div>
      <p className="text-xs leading-relaxed text-neutral-subtext">
        {description}
      </p>
    </div>
  );
}

"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/utils";
import { usePressRipple } from "@/shared/hooks/usePressRipple";
import PressRippleLayer from "@/shared/components/feedback/PressRippleLayer";
import type { PressRippleTone } from "@/shared/types/feedback.types";

const buttonVariants = cva(
  "group/button relative overflow-hidden inline-flex shrink-0 items-center justify-center rounded-sm border border-transparent bg-clip-padding text-sm font-semibold tracking-[-0.005em] whitespace-nowrap transition-[background-color,border-color,color,transform,opacity] duration-150 ease-out outline-none select-none cursor-pointer active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/35 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        brand:
          "bg-brand-accent font-bold text-brand-accent-foreground shadow-accent hover:bg-brand-accent-hover",
        outline:
          "border-neutral-border bg-card text-foreground hover:border-neutral-border-strong hover:bg-surface-sunken/60 aria-expanded:bg-muted aria-expanded:text-foreground dark:bg-surface-elevated/50 dark:hover:bg-surface-elevated",
        secondary:
          "bg-secondary text-secondary-foreground border-neutral-border/80 hover:bg-neutral-border/50 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "text-foreground/85 hover:bg-surface-sunken/80 hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-surface-elevated/60",
        destructive:
          "bg-destructive font-bold text-white shadow-xs hover:bg-destructive/90 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        link: "text-brand-accent font-semibold underline-offset-4 hover:text-brand-accent-hover hover:underline",
      },
      size: {
        default:
          "h-10 gap-2 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-7 gap-1 rounded-sm px-2.5 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-3.5 text-xs has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        lg: "h-11 gap-2 px-5 text-sm has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-9",
        "icon-xs": "size-7 rounded-sm [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function getRippleTone(
  variant: VariantProps<typeof buttonVariants>["variant"],
): PressRippleTone {
  if (variant === "outline" || variant === "ghost" || variant === "secondary") {
    return "accent";
  }
  return "light";
}

function Button({
  className,
  variant = "default",
  size = "default",
  children,
  onPointerDown,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  const { ripples, triggerRipple, removeRipple } = usePressRipple();
  const showRipple = variant !== "link";

  const handlePointerDown: NonNullable<ButtonPrimitive.Props["onPointerDown"]> = (
    event,
  ) => {
    if (showRipple && !props.disabled) {
      triggerRipple(event);
    }
    onPointerDown?.(event);
  };

  return (
    <ButtonPrimitive
      data-slot="button"
      onPointerDown={handlePointerDown}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {showRipple && (
        <PressRippleLayer
          ripples={ripples}
          onRippleEnd={removeRipple}
          tone={getRippleTone(variant)}
        />
      )}
      {children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };

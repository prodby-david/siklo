"use client";

import type { ReactNode, InputHTMLAttributes } from "react";
import { useErrorShake } from "@/shared/hooks/useErrorShake";
import FormFieldError from "@/shared/components/feedback/FormFieldError";

type ContactProps = {
  label?: string;
  placeholder?: string;
  register?: (name: never, options?: never) => Record<string, unknown>;
  errors?: Record<string, { message?: string }>;
  icon?: ReactNode;
  labelText?: string;
  maxLength?: number;
  type?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export default function FormContactNumberInput({
  label = "",
  placeholder = "",
  register,
  errors = {},
  icon,
  maxLength,
  labelText,
  type = "tel",
  className,
  ...props
}: ContactProps) {
  const registerProps = register && label ? register(label as never) : {};
  const errorKey = label || props.name || props.id || "";
  const errorMessage = errorKey ? errors?.[errorKey]?.message : undefined;
  const hasError = Boolean(errorKey && errors && errors[errorKey]);
  const isShaking = useErrorShake(hasError, errorMessage);

  return (
    <div className="flex flex-col gap-1.5 flex-1">
      {labelText !== "" && (
        <label
          htmlFor={label || props.id}
          className="text-[13px] font-semibold tracking-[-0.005em] text-foreground/90"
        >
          {labelText || label}
        </label>
      )}
      <div
        className={`group relative flex items-center ${isShaking ? "siklo-error-shake" : ""}`}
      >
        {icon && (
          <span
            className={`absolute left-3.5 pointer-events-none transition-colors duration-150 ${
              hasError
                ? "text-danger"
                : "text-neutral-subtext/80 group-focus-within:text-brand-accent"
            }`}
          >
            {icon}
          </span>
        )}
        <input
          id={label || props.id}
          name={label || props.name}
          placeholder={placeholder}
          type={type}
          maxLength={maxLength}
          aria-invalid={hasError}
          className={`h-11 w-full text-sm font-normal siklo-tabular tracking-[0.02em] border rounded-sm transition-colors duration-150 disabled:bg-surface-sunken disabled:text-neutral-subtext disabled:cursor-not-allowed focus:outline-none focus-visible:outline-none ${
            icon ? "pl-10 pr-3.5" : "px-3.5"
          } ${
            hasError
              ? "border-danger bg-danger-bg/20 text-foreground placeholder:text-neutral-subtext/70 focus:ring-2 focus:ring-danger/20 focus:border-danger"
              : "border-input bg-card dark:bg-surface-sunken text-foreground placeholder:text-neutral-subtext/70 hover:border-neutral-border-strong focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/25"
          } ${className || ""}`}
          {...registerProps}
          {...props}
        />
      </div>
      <FormFieldError message={hasError ? errorMessage : undefined} />
    </div>
  );
}

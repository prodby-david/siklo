"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { useErrorShake } from "@/shared/hooks/useErrorShake";
import FormFieldError from "@/shared/components/feedback/FormFieldError";

export type FormInputProps = {
  label?: string;
  placeholder?: string;
  register?: (name: never, options?: never) => Record<string, unknown>;
  errors?: Record<string, { message?: string }>;
  icon?: ReactNode;
  type?: string;
  labelText?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export function useFormInputField({
  label = "",
  register,
  errors = {},
  id,
  name,
}: Pick<FormInputProps, "label" | "register" | "errors" | "id" | "name">) {
  const fallbackId = useId();
  const inputId = id || label || fallbackId;
  const registerProps = register && label ? register(label as never) : {};
  const errorKey = label || name || id || "";
  const errorMessage = errorKey ? errors?.[errorKey]?.message : undefined;
  const hasError = Boolean(errorKey && errors && errors[errorKey]);
  const isShaking = useErrorShake(hasError, errorMessage);

  return {
    inputId,
    registerProps,
    errorMessage,
    hasError,
    isShaking,
  };
}

export function FormFieldShell({
  inputId,
  labelText,
  label,
  icon,
  hasError,
  isShaking,
  errorMessage,
  children,
}: {
  inputId: string;
  labelText?: string;
  label: string;
  icon?: ReactNode;
  hasError: boolean;
  isShaking: boolean;
  errorMessage?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      {labelText !== "" && (
        <label
          htmlFor={inputId}
          className="text-[13px] font-semibold tracking-[-0.005em] text-foreground/90"
        >
          {labelText || label}
        </label>
      )}
      <div
        className={`group relative flex items-center ${
          isShaking ? "siklo-error-shake" : ""
        }`}
      >
        {icon && (
          <span
            className={`pointer-events-none absolute left-3.5 transition-colors duration-150 ${
              hasError
                ? "text-danger"
                : "text-neutral-subtext/80 group-focus-within:text-brand-accent"
            }`}
          >
            {icon}
          </span>
        )}
        {children}
      </div>
      <FormFieldError message={hasError ? errorMessage : undefined} />
    </div>
  );
}

export function getFormInputClassName({
  hasIcon,
  hasError,
  rightPaddingClass = "pr-3.5",
  className = "",
}: {
  hasIcon: boolean;
  hasError: boolean;
  rightPaddingClass?: string;
  className?: string;
}) {
  const stateClasses = hasError
    ? "border-danger bg-danger-bg/20 text-foreground placeholder:text-neutral-subtext/70 focus:border-danger focus:ring-2 focus:ring-danger/20"
    : "border-input bg-card text-foreground placeholder:text-neutral-subtext/70 hover:border-neutral-border-strong focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/25 dark:bg-surface-sunken";

  return `h-11 w-full rounded-sm border text-sm font-normal transition-colors duration-150 focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-neutral-subtext ${
    hasIcon ? "pl-10" : "pl-3.5"
  } ${rightPaddingClass} ${stateClasses} ${className}`.trim();
}

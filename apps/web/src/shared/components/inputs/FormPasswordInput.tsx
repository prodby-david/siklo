"use client";

import { useState, type ReactNode, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useErrorShake } from "@/shared/hooks/useErrorShake";
import FormFieldError from "@/shared/components/feedback/FormFieldError";

type PasswordInputProps = {
  label?: string;
  labelText?: string;
  placeholder?: string;
  register?: (name: never, options?: never) => Record<string, unknown>;
  errors?: Record<string, { message?: string }>;
  icon?: ReactNode;
  showPassword?: boolean;
  setShowPassword?: (showPassword: boolean) => void;
} & InputHTMLAttributes<HTMLInputElement>;

export default function FormPasswordInput({
  label = "",
  labelText,
  placeholder = "",
  register,
  errors = {},
  icon,
  showPassword: externalShowPassword,
  setShowPassword: externalSetShowPassword,
  className,
  ...props
}: PasswordInputProps) {
  const [internalShowPassword, setInternalShowPassword] = useState(false);

  const showPassword =
    externalShowPassword !== undefined
      ? externalShowPassword
      : internalShowPassword;
  const setShowPassword = externalSetShowPassword || setInternalShowPassword;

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
          type={showPassword ? "text" : "password"}
          aria-invalid={hasError}
          className={`h-11 w-full text-sm font-normal border rounded-sm transition-colors duration-150 focus:outline-none focus-visible:outline-none ${
            icon ? "pl-10" : "px-3.5"
          } pr-10 ${
            hasError
              ? "border-danger bg-danger-bg/20 text-foreground placeholder:text-neutral-subtext/70 focus:ring-2 focus:ring-danger/20 focus:border-danger"
              : "border-input bg-card dark:bg-surface-sunken text-foreground placeholder:text-neutral-subtext/70 hover:border-neutral-border-strong focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/25"
          } ${className || ""}`}
          {...registerProps}
          {...props}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          className="absolute right-2.5 text-neutral-subtext hover:text-foreground cursor-pointer transition-[color,background-color,transform] duration-150 active:scale-[0.93] p-1.5 rounded-sm hover:bg-surface-sunken/80"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>
      <FormFieldError message={hasError ? errorMessage : undefined} />
    </div>
  );
}

"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  FormFieldShell,
  getFormInputClassName,
  useFormInputField,
  type FormInputProps,
} from "./FormFieldShell";

type PasswordInputProps = FormInputProps & {
  showPassword?: boolean;
  setShowPassword?: (showPassword: boolean) => void;
};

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

  const { inputId, registerProps, errorMessage, hasError, isShaking } =
    useFormInputField({
      label,
      register,
      errors,
      id: props.id,
      name: props.name,
    });

  return (
    <FormFieldShell
      inputId={inputId}
      labelText={labelText}
      label={label}
      icon={icon}
      hasError={hasError}
      isShaking={isShaking}
      errorMessage={errorMessage}
    >
      <input
        name={label || undefined}
        placeholder={placeholder}
        aria-invalid={hasError}
        className={getFormInputClassName({
          hasIcon: Boolean(icon),
          hasError,
          rightPaddingClass: "pr-10",
          className,
        })}
        {...props}
        {...registerProps}
        id={inputId}
        type={showPassword ? "text" : "password"}
      />

      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        aria-label={showPassword ? "Hide password" : "Show password"}
        aria-pressed={showPassword}
        className="absolute right-2.5 cursor-pointer rounded-sm p-1.5 text-neutral-subtext transition-[color,background-color,transform] duration-150 hover:bg-surface-sunken/80 hover:text-foreground active:scale-[0.93]"
      >
        {showPassword ? (
          <EyeOff className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
      </button>
    </FormFieldShell>
  );
}

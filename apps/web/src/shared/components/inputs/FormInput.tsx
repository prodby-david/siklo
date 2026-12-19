"use client";

import {
  FormFieldShell,
  getFormInputClassName,
  useFormInputField,
  type FormInputProps,
} from "./FormFieldShell";

export default function FormInput({
  label = "",
  placeholder = "",
  register,
  errors = {},
  icon,
  type = "text",
  labelText,
  className,
  ...props
}: FormInputProps) {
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
        type={type}
        aria-invalid={hasError}
        className={getFormInputClassName({
          hasIcon: Boolean(icon),
          hasError,
          className,
        })}
        {...props}
        {...registerProps}
        id={inputId}
      />
    </FormFieldShell>
  );
}

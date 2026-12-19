"use client";

import FormInput from "./FormInput";
import type { FormInputProps } from "./FormFieldShell";

export default function FormContactNumberInput({
  type = "tel",
  className = "",
  ...props
}: FormInputProps) {
  return (
    <FormInput
      type={type}
      className={`siklo-tabular tracking-[0.02em] ${className}`.trim()}
      {...props}
    />
  );
}

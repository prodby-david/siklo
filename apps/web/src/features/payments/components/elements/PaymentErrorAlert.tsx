"use client";

import { AlertCircle } from "lucide-react";
import { MotionCollapse } from "@/shared/motion";
import { PaymentErrorAlertProps } from "../../types/payment.types";

export default function PaymentErrorAlert({ message }: PaymentErrorAlertProps) {
  return (
    <MotionCollapse isOpen={Boolean(message)}>
      <div
        role="alert"
        className="flex items-center gap-1.5 rounded-sm border border-danger-border bg-danger-bg p-2.5 text-xs font-semibold leading-relaxed text-danger"
      >
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
    </MotionCollapse>
  );
}

"use client";

import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";
import type { SubmitButtonProps } from "../../types/signup.types";

export default function SubmitButton({
  isSubmitting,
  text,
  isRedirecting,
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      variant="brand"
      size="lg"
      disabled={isSubmitting || isRedirecting}
      className="mt-2 w-full"
    >
      <ActionStateLabel
        state={isSubmitting || isRedirecting ? "loading" : "idle"}
        idleLabel={text}
        loadingLabel={isRedirecting ? "Redirecting..." : "Creating account..."}
      />
    </Button>
  );
}

"use client";

import { Plus } from "lucide-react";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";
import type { CreateGroupSubmitButtonProps } from "../../types/create-group-field.types";

export default function CreateGroupSubmitButton({
  isPending,
}: CreateGroupSubmitButtonProps) {
  return (
    <Button
      type="submit"
      variant="brand"
      size="lg"
      disabled={isPending}
      className="px-6 text-xs font-extrabold"
    >
      <ActionStateLabel
        state={isPending ? "loading" : "idle"}
        idleLabel="Create Paluwagan Group"
        loadingLabel="Creating Group..."
        idleIcon={<Plus className="h-4 w-4 stroke-[2.5]" />}
      />
    </Button>
  );
}

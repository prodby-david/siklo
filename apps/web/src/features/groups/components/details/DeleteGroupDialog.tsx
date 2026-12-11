"use client";

import { useState } from "react";
import { Trash2, AlertTriangle } from "lucide-react";
import Loader from "@/shared/components/loader/Loader";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import { DeleteGroupDialogProps } from "@/features/groups/types/group.types";

export default function DeleteGroupDialog({
  isDeleting,
  isStarting = false,
  onDelete,
  groupName,
}: DeleteGroupDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleDelete = async () => {
    onDelete();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        disabled={isDeleting || isStarting}
        className="flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-danger-border bg-danger-bg px-3 text-xs font-extrabold text-danger transition-opacity hover:opacity-85 active:scale-98 disabled:pointer-events-none disabled:opacity-50"
      >
        <Trash2 className="h-3.5 w-3.5" />
        <span>Delete Group</span>
      </button>

      <Dialog open={isOpen} onOpenChange={(open) => !isDeleting && setIsOpen(open)}>
        {isDeleting && <Loader text="Deleting savings group..." />}
        <DialogContent className="p-5 sm:max-w-md sm:p-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0 rounded-sm border border-danger-border bg-danger-bg p-2.5 text-danger">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <DialogHeader className="space-y-1 text-left">
                <DialogTitle className="siklo-display text-base text-foreground">
                  Delete {groupName ? `"${groupName}"` : "Group"}?
                </DialogTitle>
                <DialogDescription>
                  <span className="block text-xs leading-relaxed text-neutral-subtext">
                    This action cannot be undone. This will permanently delete the group,
                    assigned member slots, and all associated activity records.
                  </span>
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-neutral-border pt-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setIsOpen(false)}
                className="h-10 w-full cursor-pointer rounded-sm border border-neutral-border bg-card px-4 text-center text-xs font-bold text-foreground transition-colors hover:bg-surface-sunken active:scale-98 disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>
              <Button
                type="button"
                variant="destructive"
                disabled={isDeleting}
                onClick={handleDelete}
                className="w-full text-xs font-extrabold sm:w-auto"
              >
                <ActionStateLabel
                  state={isDeleting ? "loading" : "idle"}
                  idleLabel="Yes, Delete Group"
                  loadingLabel="Deleting..."
                  idleIcon={<Trash2 className="h-3.5 w-3.5" />}
                />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { LogOut, ShieldCheck } from "lucide-react";
import Loader from "@/shared/components/loader/Loader";
import type { SignOutModalProps } from "../types/signout.types";

export default function SignOutModal({
  isOpen,
  onClose,
  onConfirm,
  isSigningOut,
}: SignOutModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !isSigningOut && onClose()}
    >
      <DialogContent className="sm:max-w-md">
        {isSigningOut && <Loader text="Signing out..." />}
        <DialogHeader>
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-danger-bg/80 text-danger border border-danger-border/40">
              <LogOut className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <DialogTitle>Sign Out of Siklo</DialogTitle>
              <DialogDescription>
                Are you sure you want to sign out of your account?
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="siklo-surface-sunken flex items-start gap-3 p-3.5">
          <ShieldCheck className="h-4 w-4 shrink-0 text-brand-accent mt-0.5" />
          <p className="text-[13px] text-neutral-subtext leading-relaxed text-pretty">
            Your groups, turn schedules, and ledger records stay saved until you
            return.
          </p>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSigningOut}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={() => onConfirm()}
            disabled={isSigningOut}
            className="w-full sm:w-auto"
          >
            {isSigningOut ? "Signing out..." : "Sign Out"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

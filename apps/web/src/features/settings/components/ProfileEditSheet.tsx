"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, Phone, Lock, X, Save } from "lucide-react";
import {
  sikloBackdropVariants,
  sikloSheetRightVariants,
} from "@/shared/motion";
import {
  Input,
  ContactNumberInput,
  PasswordInput,
} from "@/shared/components/inputs";
import { Button } from "@/shared/components/ui/button";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { ProfileEditSheetProps } from "../types/settings.types";
import AvatarUploader from "./AvatarUploader";

export default function ProfileEditSheet({
  isOpen,
  onClose,
  onSubmit,
  register,
  errors,
  isSubmitting,
  isEmailChanged,
  avatarUrl,
  userName,
  onAvatarChange,
}: ProfileEditSheetProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            variants={sikloBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-black/50"
          />

          <motion.aside
            variants={sikloSheetRightVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 w-full sm:w-[460px] h-full bg-card border-l border-neutral-border shadow-elevated flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-5 sm:p-6 border-b border-neutral-border bg-card sticky top-0 z-20">
              <div>
                <h2 className="text-base siklo-display text-foreground">
                  Edit Profile
                </h2>
                <p className="text-xs text-neutral-subtext mt-0.5">
                  Update your photo, name, and contact details.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-sm flex items-center justify-center text-neutral-subtext hover:text-foreground bg-surface-sunken transition-colors cursor-pointer"
                aria-label="Close edit sheet"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <form
              onSubmit={onSubmit}
              className="flex-1 flex flex-col justify-between p-5 sm:p-6 overflow-y-auto no-scrollbar"
            >
              <div className="space-y-4">
                <AvatarUploader
                  currentAvatarUrl={avatarUrl}
                  name={userName}
                  onAvatarChange={onAvatarChange}
                  disabled={isSubmitting}
                />

                <Input
                  label="name"
                  labelText="Full Name"
                  placeholder="Juan Dela Cruz"
                  icon={<User className="w-4 h-4 text-neutral-subtext" />}
                  register={register}
                  errors={errors}
                  disabled={isSubmitting}
                />

                <Input
                  label="email"
                  labelText="Email Address"
                  placeholder="juan@example.com"
                  type="email"
                  icon={<Mail className="w-4 h-4 text-neutral-subtext" />}
                  register={register}
                  errors={errors}
                  disabled={isSubmitting}
                />

                {isEmailChanged && (
                  <PasswordInput
                    label="currentPassword"
                    labelText="Current Password (required to change email)"
                    placeholder="Enter your current password"
                    icon={<Lock className="w-4 h-4 text-neutral-subtext" />}
                    register={register}
                    errors={errors}
                    disabled={isSubmitting}
                  />
                )}

                <ContactNumberInput
                  label="contactNumber"
                  labelText="Contact Number"
                  placeholder="09123456789"
                  maxLength={11}
                  icon={<Phone className="w-4 h-4 text-neutral-subtext" />}
                  register={register}
                  errors={errors}
                  disabled={isSubmitting}
                />
              </div>

              <div className="pt-5 border-t border-neutral-border flex items-center justify-end gap-2.5 mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="rounded-sm text-xs font-bold cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="brand"
                  disabled={isSubmitting}
                  className="cursor-pointer gap-2 rounded-sm text-xs font-bold"
                >
                  <ActionStateLabel
                    state={isSubmitting ? "loading" : "idle"}
                    idleLabel="Save Changes"
                    loadingLabel="Saving..."
                    idleIcon={<Save className="w-4 h-4" />}
                  />
                </Button>
              </div>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

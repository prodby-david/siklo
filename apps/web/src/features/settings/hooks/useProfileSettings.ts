"use client";

import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  userProfileSettingSchema,
  type UserProfileSettingDTO,
} from "@siklo/shared-schemas";
import { updateProfileSettings } from "../api/userProfileSettings";
import { toast } from "sonner";
import { useState } from "react";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import { useSocket } from "@/shared/providers/SocketProvider";

export default function useProfileSettings() {
  const queryClient = useQueryClient();
  const { reconnect } = useSocket();
  const { data: user } = useGetCurrentName();
  const {
    handleSubmit,
    reset,
    register,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UserProfileSettingDTO>({
    resolver: zodResolver(userProfileSettingSchema),
    values: {
      name: user?.name || "",
      email: user?.email || "",
      contactNumber: user?.contactNumber || "",
      avatarUrl: user?.avatarUrl || null,
      currentPassword: "",
    },
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const avatarUrl = useWatch({ control, name: "avatarUrl" });
  const watchedEmail = useWatch({ control, name: "email" });
  const isEmailChanged = Boolean(
    user?.email &&
      watchedEmail &&
      watchedEmail.trim().toLowerCase() !== user.email.toLowerCase(),
  );

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => {
    reset({
      name: user?.name || "",
      email: user?.email || "",
      contactNumber: user?.contactNumber || "",
      avatarUrl: user?.avatarUrl || null,
      currentPassword: "",
    });
    setIsDrawerOpen(false);
  };

  const handleAvatarChange = (newAvatar: string | null) => {
    setValue("avatarUrl", newAvatar, { shouldDirty: true });
  };

  const onSubmit = async (data: UserProfileSettingDTO) => {
    const emailChanged = Boolean(
      user?.email &&
        data.email.trim().toLowerCase() !== user.email.toLowerCase(),
    );

    if (emailChanged && !data.currentPassword) {
      toast.error("Current password is required to change your email address.");
      return;
    }

    const payload: UserProfileSettingDTO = {
      name: data.name,
      email: data.email,
      contactNumber: data.contactNumber,
      avatarUrl: data.avatarUrl,
      ...(emailChanged && data.currentPassword
        ? { currentPassword: data.currentPassword }
        : {}),
    };

    try {
      await updateProfileSettings(payload);
      if (emailChanged) {
        reconnect();
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["current-name"] }),
        queryClient.invalidateQueries({ queryKey: ["groups"] }),
      ]);
      toast.success("Profile updated successfully");
      setIsDrawerOpen(false);
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to update profile"));
    }
  };

  const onInvalid = (formErrors: FieldErrors<UserProfileSettingDTO>) => {
    const firstError = Object.values(formErrors)[0]?.message;
    toast.error(
      firstError
        ? String(firstError)
        : "Please fill in all required profile fields correctly.",
    );
  };

  return {
    user,
    handleSubmit: (e?: React.BaseSyntheticEvent) =>
      handleSubmit(onSubmit, onInvalid)(e),
    register,
    avatarUrl,
    isEmailChanged,
    handleAvatarChange,
    errors,
    isSubmitting,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
  };
}

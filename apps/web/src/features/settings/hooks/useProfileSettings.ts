"use client";

import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  userProfileSettingSchema,
  type UserProfileSettingDTO,
} from "@siklo/shared-schemas";
import { updateProfileSettings } from "../api/userProfileSettings";
import { toast } from "sonner";
import axios from "axios";
import { useState } from "react";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { useQueryClient } from "@tanstack/react-query";

export default function useProfileSettings() {
  const queryClient = useQueryClient();
  const { data: user } = useGetCurrentName();
  const {
    handleSubmit,
    reset,
    register,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UserProfileSettingDTO>({
    resolver: zodResolver(userProfileSettingSchema),
    values: {
      name: user?.name || "",
      email: user?.email || "",
      contactNumber: user?.contactNumber || "",
      avatarUrl: user?.avatarUrl || null,
    },
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const avatarUrl = watch("avatarUrl");

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => {
    reset({
      name: user?.name || "",
      email: user?.email || "",
      contactNumber: user?.contactNumber || "",
      avatarUrl: user?.avatarUrl || null,
    });
    setIsDrawerOpen(false);
  };

  const handleAvatarChange = (newAvatar: string | null) => {
    setValue("avatarUrl", newAvatar, { shouldDirty: true });
  };

  const onSubmit = async (data: UserProfileSettingDTO) => {
    try {
      await updateProfileSettings(data);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["current-name"] }),
        queryClient.invalidateQueries({ queryKey: ["groups"] }),
      ]);
      toast.success("Profile updated successfully");
      setIsDrawerOpen(false);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data.message || "Failed to update profile";
        toast.error(message);
        return;
      }

      toast.error((error as Error).message);
    }
  };

  const onInvalid = (formErrors: FieldErrors<UserProfileSettingDTO>) => {
    const firstError = Object.values(formErrors)[0]?.message;
    toast.error(
      firstError ? String(firstError) : "Please fill in all required profile fields correctly."
    );
  };

  return {
    user,
    handleSubmit: handleSubmit(onSubmit, onInvalid),
    register,
    avatarUrl,
    handleAvatarChange,
    errors,
    isSubmitting,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
  };
}

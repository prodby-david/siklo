"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  userProfileSettingSchema,
  type UserProfileSettingDTO,
} from "@siklo/shared-schemas";
import { updateProfileSettings } from "../api/userProfileSettings";
import { toast } from "sonner";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import { useSocket } from "@/shared/providers/SocketProvider";
import { uploadImageToS3 } from "@/shared/utils/uploadImageToS3";

export default function useProfileSettings() {
  const queryClient = useQueryClient();
  const { reconnect } = useSocket();
  const { data: user } = useGetCurrentName();
  const {
    handleSubmit,
    reset,
    register,
    control,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm<UserProfileSettingDTO>({
    resolver: zodResolver(userProfileSettingSchema),
    values: {
      name: user?.name || "",
      email: user?.email || "",
      contactNumber: user?.contactNumber || "",
      currentPassword: "",
    },
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [pendingAvatar, setPendingAvatar] = useState<Blob | null | undefined>(
    undefined,
  );
  const [blobPreviewUrl, setBlobPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const uploadedAvatarRef = useRef<{ blob: Blob; key: string } | null>(null);

  const revokePreviewUrl = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      revokePreviewUrl();
    };
  }, []);

  const avatarUrl =
    pendingAvatar === null
      ? null
      : pendingAvatar
        ? blobPreviewUrl
        : user?.avatarUrl || null;

  const watchedEmail = useWatch({ control, name: "email" });
  const isEmailChanged = Boolean(
    user?.email &&
      watchedEmail &&
      watchedEmail.trim().toLowerCase() !== user.email.toLowerCase(),
  );

  const resetPendingAvatar = () => {
    revokePreviewUrl();
    uploadedAvatarRef.current = null;
    setPendingAvatar(undefined);
    setBlobPreviewUrl(null);
  };

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => {
    reset({
      name: user?.name || "",
      email: user?.email || "",
      contactNumber: user?.contactNumber || "",
      currentPassword: "",
    });
    resetPendingAvatar();
    setIsDrawerOpen(false);
  };

  const handleAvatarChange = (newAvatar: Blob | null) => {
    revokePreviewUrl();
    uploadedAvatarRef.current = null;
    if (newAvatar) {
      const nextUrl = URL.createObjectURL(newAvatar);
      previewUrlRef.current = nextUrl;
      setBlobPreviewUrl(nextUrl);
      setPendingAvatar(newAvatar);
      return;
    }

    setBlobPreviewUrl(null);
    setPendingAvatar(null);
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

    try {
      let nextAvatarKey: string | null | undefined;

      if (pendingAvatar instanceof Blob) {
        if (uploadedAvatarRef.current?.blob === pendingAvatar) {
          nextAvatarKey = uploadedAvatarRef.current.key;
        } else {
          setIsUploadingAvatar(true);
          try {
            const key = await uploadImageToS3(pendingAvatar, "avatar");
            uploadedAvatarRef.current = { blob: pendingAvatar, key };
            nextAvatarKey = key;
          } finally {
            setIsUploadingAvatar(false);
          }
        }
      } else if (pendingAvatar === null) {
        nextAvatarKey = null;
      }

      const payload: UserProfileSettingDTO = {
        name: data.name,
        email: data.email,
        contactNumber: data.contactNumber,
        ...(nextAvatarKey !== undefined ? { avatarUrl: nextAvatarKey } : {}),
        ...(emailChanged && data.currentPassword
          ? { currentPassword: data.currentPassword }
          : {}),
      };

      await updateProfileSettings(payload);
      if (emailChanged) {
        reconnect();
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["current-name"] }),
        queryClient.invalidateQueries({ queryKey: ["groups"] }),
      ]);
      resetPendingAvatar();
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
    isSubmitting: isUploadingAvatar || isFormSubmitting,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
  };
}

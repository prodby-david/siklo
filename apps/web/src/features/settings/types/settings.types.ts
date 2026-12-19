import type { LucideIcon } from "lucide-react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { UserProfileSettingDTO } from "@siklo/shared-schemas";

export type SettingsTabId = "profile" | "security" | "payments";

export interface SettingsTab {
  id: SettingsTabId;
  label: string;
  icon: LucideIcon;
}

export interface ProfileEditSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  register: UseFormRegister<UserProfileSettingDTO>;
  errors: FieldErrors<UserProfileSettingDTO>;
  isSubmitting: boolean;
  isEmailChanged: boolean;
  avatarUrl?: string | null;
  userName?: string;
  onAvatarChange: (base64Url: string | null) => void;
}

import type { UserAvatarSize } from "@/shared/types/avatar.types";

export const USER_AVATAR_SIZES: Record<
  UserAvatarSize,
  { container: string; pixels: number }
> = {
  xs: { container: "h-7 w-7", pixels: 28 },
  sm: { container: "h-8 w-8", pixels: 32 },
  md: { container: "h-9 w-9", pixels: 36 },
  lg: { container: "h-13 w-13", pixels: 52 },
  xl: { container: "h-16 w-16", pixels: 64 },
};

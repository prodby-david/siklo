export type UserAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface DefaultAvatarArtProps {
  className?: string;
}

export interface UserAvatarProps {
  src?: string | null;
  avatarUrl?: string | null;
  name?: string | null;
  size?: UserAvatarSize;
  className?: string;
  alt?: string;
}

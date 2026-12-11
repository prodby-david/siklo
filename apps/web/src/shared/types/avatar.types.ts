export type UserAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface DefaultAvatarArtProps {
  className?: string;
}

export interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  seed?: string | null;
  size?: UserAvatarSize;
  className?: string;
  alt?: string;
}

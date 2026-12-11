import type { DefaultAvatarArtProps } from "@/shared/types/avatar.types";

export default function DefaultAvatarArt({ className }: DefaultAvatarArtProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" fill="#0c1b2e" />
      <path
        d="M0 44 C18 36 46 36 64 44 L64 64 L0 64 Z"
        fill="#132a46"
      />
      <path
        d="M12 64 C13 50 21 43 32 43 C43 43 51 50 52 64 Z"
        fill="#cbd5e1"
      />
      <path
        d="M25.5 44.5 L32 51 L38.5 44.5"
        stroke="#14b8a6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="21.5" y="14.5" width="21" height="22.5" rx="10.5" fill="#e2e8f0" />
    </svg>
  );
}

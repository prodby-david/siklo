"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/shared/lib/utils";
import { USER_AVATAR_SIZES } from "@/shared/constants/avatar.constants";
import DefaultAvatarArt from "@/shared/components/avatar/DefaultAvatarArt";
import type { UserAvatarProps } from "@/shared/types/avatar.types";

export default function UserAvatar({
  src,
  avatarUrl,
  name,
  size = "md",
  className,
  alt,
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const { container, pixels } = USER_AVATAR_SIZES[size];
  const resolvedSrc = src ?? avatarUrl;
  const showImage = Boolean(resolvedSrc && resolvedSrc !== failedSrc);

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-sm select-none",
        container,
        className,
      )}
    >
      {showImage && resolvedSrc ? (
        <Image
          src={resolvedSrc}
          alt={alt || name || "User avatar"}
          width={pixels}
          height={pixels}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(resolvedSrc)}
          unoptimized
        />
      ) : (
        <DefaultAvatarArt className="block h-full w-full" />
      )}
    </div>
  );
}

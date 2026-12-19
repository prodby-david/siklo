"use client";

import { useRef, useState, ChangeEvent } from "react";
import { Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";
import UserAvatar from "@/shared/components/avatar/UserAvatar";
import AvatarCropModal from "./AvatarCropModal";

interface AvatarUploaderProps {
  currentAvatarUrl?: string | null;
  name?: string;
  onAvatarChange: (base64Url: string | null) => void;
  disabled?: boolean;
}

export default function AvatarUploader({
  currentAvatarUrl,
  name,
  onAvatarChange,
  disabled = false,
}: AvatarUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a PNG, JPG, or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile picture must be under 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setRawImageSrc(result);
      setIsCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleApplyCrop = (croppedDataUrl: string) => {
    if (croppedDataUrl.length > 2_000_000) {
      toast.error(
        "Cropped profile image is too large. Please choose a smaller image.",
      );
      return;
    }

    onAvatarChange(croppedDataUrl);
  };

  const handleRemove = () => {
    onAvatarChange(null);
  };

  return (
    <>
      <div className="flex flex-col items-center justify-center p-5 siklo-surface-sunken space-y-3 text-center">
        <div
          onClick={() => !disabled && fileInputRef.current?.click()}
          className="relative group cursor-pointer"
        >
          <UserAvatar
            src={currentAvatarUrl}
            name={name}
            alt={name || "Profile avatar"}
            className="h-20 w-20 border-2 border-brand-accent/40 transition-transform duration-200 group-hover:scale-105"
          />

          <div className="absolute inset-0 rounded-sm bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity duration-150">
            <Camera className="w-4 h-4 mb-0.5" />
            <span className="text-[10px] font-bold">Edit</span>
          </div>

          <div className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-sm bg-card border border-neutral-border flex items-center justify-center text-foreground group-hover:border-brand-accent transition-colors">
            <Camera className="w-3.5 h-3.5 text-neutral-subtext group-hover:text-brand-accent transition-colors" />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 rounded-sm border border-neutral-border bg-card hover:border-brand-accent text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5 text-brand-accent" />
              <span>Change photo</span>
            </button>

            {currentAvatarUrl && (
              <button
                type="button"
                disabled={disabled}
                onClick={handleRemove}
                className="px-3 py-1.5 rounded-sm hover:bg-danger-bg text-neutral-subtext hover:text-danger text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
          <p className="text-[11px] text-neutral-subtext">
            JPG, PNG, or WebP (Max 5MB)
          </p>
        </div>
      </div>

      {isCropModalOpen && rawImageSrc && (
        <AvatarCropModal
          imageSrc={rawImageSrc}
          isOpen={isCropModalOpen}
          onClose={() => {
            setIsCropModalOpen(false);
            setRawImageSrc(null);
          }}
          onApplyCrop={handleApplyCrop}
        />
      )}
    </>
  );
}

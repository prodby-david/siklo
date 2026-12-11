"use client";

import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";
import { cropImage } from "../utils/cropImage";

interface AvatarCropModalProps {
  imageSrc: string;
  isOpen: boolean;
  onClose: () => void;
  onApplyCrop: (croppedDataUrl: string) => void;
}

export default function AvatarCropModal({
  imageSrc,
  isOpen,
  onClose,
  onApplyCrop,
}: AvatarCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  if (!isOpen) return null;

  const handleCropComplete = (
    _croppedArea: Area,
    croppedAreaPixels: Area
  ) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleApply = async () => {
    if (!croppedAreaPixels) return;

    try {
      setIsCropping(true);
      const croppedUrl = await cropImage(imageSrc, croppedAreaPixels);
      onApplyCrop(croppedUrl);
      onClose();
    } catch {
      toast.error("Failed to crop image. Please try again.");
    } finally {
      setIsCropping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-sm bg-surface-elevated shadow-elevated dark:border dark:border-neutral-border-strong/70 p-5 space-y-4 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-foreground">Adjust photo</h3>
            <p className="text-xs text-neutral-subtext">
              Drag and zoom to frame your picture
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isCropping}
            className="w-8 h-8 rounded-sm flex items-center justify-center text-neutral-subtext hover:text-foreground bg-surface-sunken border border-neutral-border transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative w-full aspect-square rounded-sm overflow-hidden bg-surface-inverse border border-neutral-border">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="rect"
            showGrid={false}
            onCropChange={setCrop}
            onCropComplete={handleCropComplete}
            onZoomChange={setZoom}
          />
        </div>

        <div className="flex items-center gap-3 px-1">
          <ZoomOut className="w-4 h-4 text-neutral-subtext shrink-0" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full h-1.5 bg-surface-sunken rounded-sm appearance-none cursor-pointer accent-brand-accent"
            aria-label="Zoom photo"
          />
          <ZoomIn className="w-4 h-4 text-neutral-subtext shrink-0" />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-border">
          <button
            type="button"
            onClick={onClose}
            disabled={isCropping}
            className="px-4 py-2 rounded-sm text-xs font-bold text-neutral-subtext hover:text-foreground hover:bg-surface-sunken transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <Button
            type="button"
            variant="brand"
            size="sm"
            onClick={handleApply}
            disabled={isCropping}
            className="px-5 text-xs font-bold shadow-none"
          >
            <ActionStateLabel
              state={isCropping ? "loading" : "idle"}
              idleLabel="Apply"
              loadingLabel="Applying..."
            />
          </Button>
        </div>
      </div>
    </div>
  );
}

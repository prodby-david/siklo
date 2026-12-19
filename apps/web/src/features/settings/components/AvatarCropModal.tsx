"use client";

import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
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

  const handleCropComplete = (
    _croppedArea: Area,
    croppedAreaPixels: Area,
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
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isCropping) {
          onClose();
        }
      }}
    >
      <DialogContent
        showCloseButton={!isCropping}
        className="space-y-4 overflow-hidden p-5 sm:max-w-sm"
      >
        <DialogHeader className="pr-6 text-left">
          <DialogTitle className="text-sm font-extrabold text-foreground">
            Adjust photo
          </DialogTitle>
          <DialogDescription className="text-xs text-neutral-subtext">
            Drag and zoom to frame your picture
          </DialogDescription>
        </DialogHeader>

        <div className="relative aspect-square w-full overflow-hidden rounded-sm border border-neutral-border bg-surface-inverse">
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
          <ZoomOut className="h-4 w-4 shrink-0 text-neutral-subtext" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-sm bg-surface-sunken accent-brand-accent"
            aria-label="Zoom photo"
          />
          <ZoomIn className="h-4 w-4 shrink-0 text-neutral-subtext" />
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-neutral-border pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isCropping}
            className="cursor-pointer rounded-sm px-4 py-2 text-xs font-bold text-neutral-subtext transition-colors hover:bg-surface-sunken hover:text-foreground disabled:opacity-50"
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
      </DialogContent>
    </Dialog>
  );
}

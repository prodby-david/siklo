"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, X, FileText, ZoomIn } from "lucide-react";
import { PaymentReceiptUploaderProps } from "../../types/payment.types";

export default function PaymentReceiptUploader({
  previewImage,
  onImageChange,
  onClearImage,
  label = "Payment Receipt / Proof Image",
  isRejection = false,
  disabled = false,
}: PaymentReceiptUploaderProps) {
  const [isZoomed, setIsZoomed] = useState(false);

  const accentBorder = isRejection
    ? "border-danger-border"
    : "border-brand-accent/40";
  const hoverBorder = isRejection
    ? "hover:border-danger"
    : "hover:border-brand-accent/40";
  const iconColor = isRejection ? "text-danger" : "text-brand-accent";

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-foreground flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <FileText className={`w-3.5 h-3.5 ${iconColor}`} />
          <span>{label}</span>
        </span>
        {previewImage && (
          <button
            type="button"
            disabled={disabled}
            onClick={onClearImage}
            className="text-danger hover:underline text-[10px] flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <X className="w-3 h-3" /> Clear Image
          </button>
        )}
      </label>

      {previewImage ? (
        <>
          <div
            onClick={() => setIsZoomed(true)}
            className={`group relative flex h-36 w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-sm border ${accentBorder} bg-surface-sunken sm:h-40`}
            title="Click to zoom receipt"
          >
            <Image
              src={previewImage}
              alt="Receipt Preview"
              fill
              unoptimized
              className="object-contain"
            />
            <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-surface-inverse/60 text-xs font-bold text-surface-inverse-foreground opacity-0 transition-opacity group-hover:opacity-100">
              <ZoomIn className="h-4 w-4" />
              <span>Click to enlarge</span>
            </div>
          </div>

          {isZoomed && (
            <div
              onClick={() => setIsZoomed(false)}
              className="fixed inset-0 z-[99999] flex cursor-zoom-out items-center justify-center bg-surface-inverse/85 p-4 backdrop-blur-sm"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="siklo-surface-elevated relative flex h-[500px] max-h-[85vh] w-full max-w-2xl items-center justify-center overflow-hidden p-2"
              >
                <button
                  type="button"
                  onClick={() => setIsZoomed(false)}
                  className="absolute right-3 top-3 z-10 cursor-pointer rounded-sm bg-surface-inverse/80 p-2 text-surface-inverse-foreground transition-colors hover:bg-surface-inverse"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="relative h-full w-full">
                  <Image
                    src={previewImage}
                    alt="Receipt Full Preview"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <label
          className={`flex h-24 w-full flex-col items-center justify-center rounded-sm border-2 border-dashed border-neutral-border-strong bg-surface-sunken/70 transition-colors ${
            disabled
              ? "cursor-not-allowed opacity-60"
              : `cursor-pointer hover:bg-surface-sunken ${hoverBorder}`
          }`}
        >
          <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
            <Upload className={`mb-1 h-5 w-5 ${iconColor}`} />
            <p className="text-xs font-bold text-foreground">
              Upload receipt or screenshot
            </p>
            <p className="text-[11px] text-neutral-subtext">
              PNG, JPG, or WEBP (Max 5MB)
            </p>
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onImageChange}
            disabled={disabled}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}

"use client";

import { useState, ChangeEvent } from "react";

const ALLOWED_RECEIPT_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

interface UseReceiptImageUploadOptions {
  onImageSet?: (base64Url: string) => void;
  onImageClear?: () => void;
}

export function useReceiptImageUpload(options?: UseReceiptImageUploadOptions) {
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const reencodeImageToCleanDataUrl = async (
    targetFile: File,
  ): Promise<string> => {
    const objectUrl = URL.createObjectURL(targetFile);
    try {
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = document.createElement("img");
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Failed to read the selected image."));
        img.src = objectUrl;
      });

      if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
        throw new Error("Failed to read the selected image.");
      }

      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Failed to read the selected image.");
      }

      const outputMime =
        targetFile.type === "image/webp" ? "image/webp" : "image/jpeg";
      if (outputMime === "image/jpeg") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(image, 0, 0);

      const cleanDataUrl = canvas.toDataURL(outputMime, 0.9);
      if (
        !cleanDataUrl.startsWith("data:image/") ||
        cleanDataUrl.length > 7_000_000
      ) {
        throw new Error("Receipt image size exceeds allowed limit.");
      }
      return cleanDataUrl;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_RECEIPT_MIME_TYPES.has(file.type)) {
      setErrorMessage("Only JPEG, PNG, or WebP images are supported.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Receipt image size must be less than 5MB.");
      return;
    }

    reencodeImageToCleanDataUrl(file)
      .then((cleanDataUrl) => {
        setPreviewImage(cleanDataUrl);
        setErrorMessage(null);
        options?.onImageSet?.(cleanDataUrl);
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error &&
          error.message === "Receipt image size exceeds allowed limit."
            ? error.message
            : "Failed to read the selected image. Please try again.";
        setErrorMessage(message);
      });
  };

  const handleClearImage = () => {
    setPreviewImage(null);
    setErrorMessage(null);
    options?.onImageClear?.();
  };

  return {
    previewImage,
    errorMessage,
    setErrorMessage,
    handleImageUpload,
    handleClearImage,
  };
}

export default useReceiptImageUpload;

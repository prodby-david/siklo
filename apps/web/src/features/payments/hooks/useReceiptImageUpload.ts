"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  UPLOAD_MAX_BYTES,
  type UploadCategory,
} from "@siklo/shared-schemas";
import { uploadImageToS3 } from "@/shared/utils/uploadImageToS3";

const ALLOWED_RECEIPT_MIME_TYPES = new Set<string>(ALLOWED_IMAGE_MIME_TYPES);

export function useReceiptImageUpload() {
  const [selectedBlob, setSelectedBlob] = useState<Blob | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const uploadedKeyRef = useRef<{ blob: Blob; key: string } | null>(null);

  const revokePreviewUrl = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      revokePreviewUrl();
    };
  }, []);

  const reencodeImageToCleanBlob = async (targetFile: File): Promise<Blob> => {
    const objectUrl = URL.createObjectURL(targetFile);
    try {
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = document.createElement("img");
        img.onload = () => resolve(img);
        img.onerror = () =>
          reject(new Error("Failed to read the selected image."));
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

      const cleanBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Failed to encode the selected image."));
              return;
            }
            resolve(blob);
          },
          outputMime,
          0.9,
        );
      });

      if (cleanBlob.size > UPLOAD_MAX_BYTES["payment-proof"]) {
        throw new Error("Receipt image size exceeds allowed limit.");
      }

      return cleanBlob;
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

    if (file.size > UPLOAD_MAX_BYTES["payment-proof"]) {
      setErrorMessage("Receipt image size must be less than 5MB.");
      return;
    }

    reencodeImageToCleanBlob(file)
      .then((cleanBlob) => {
        revokePreviewUrl();
        const nextPreviewUrl = URL.createObjectURL(cleanBlob);
        previewUrlRef.current = nextPreviewUrl;
        uploadedKeyRef.current = null;
        setSelectedBlob(cleanBlob);
        setPreviewImage(nextPreviewUrl);
        setErrorMessage(null);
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
    revokePreviewUrl();
    uploadedKeyRef.current = null;
    setSelectedBlob(null);
    setPreviewImage(null);
    setErrorMessage(null);
  };

  const uploadSelectedImage = async (
    category: UploadCategory,
    target?: { roundId?: string; paymentId?: string },
  ): Promise<string | undefined> => {
    if (!selectedBlob) {
      return undefined;
    }

    if (uploadedKeyRef.current?.blob === selectedBlob) {
      return uploadedKeyRef.current.key;
    }

    const key = await uploadImageToS3(selectedBlob, category, target);
    uploadedKeyRef.current = { blob: selectedBlob, key };
    return key;
  };

  return {
    selectedBlob,
    previewImage,
    errorMessage,
    setErrorMessage,
    handleImageUpload,
    handleClearImage,
    uploadSelectedImage,
  };
}

export default useReceiptImageUpload;

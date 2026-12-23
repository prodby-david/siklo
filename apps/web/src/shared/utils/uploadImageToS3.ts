import type { UploadCategory } from "@siklo/shared-schemas";
import { api } from "@/shared/lib/axios";

interface PresignTarget {
  roundId?: string;
  paymentId?: string;
}

export async function uploadImageToS3(
  blob: Blob,
  category: UploadCategory,
  target?: PresignTarget,
): Promise<string> {
  const { data } = await api.post<{ uploadUrl: string; key: string }>(
    "/uploads/presign",
    {
      category,
      contentType: blob.type,
      contentLength: blob.size,
      ...target,
    },
  );

  const response = await fetch(data.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": blob.type },
    body: blob,
  });

  if (!response.ok) {
    throw new Error("Failed to upload image. Please try again.");
  }

  return data.key;
}

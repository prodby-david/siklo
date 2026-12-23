import { z } from "zod";
import { uuidSchema } from "../common/identifier.schema.js";

export const UPLOAD_CATEGORIES = [
  "avatar",
  "payment-proof",
  "rejection-proof",
  "disbursement-proof",
] as const;

export type UploadCategory = (typeof UPLOAD_CATEGORIES)[number];

export const UPLOAD_CATEGORY_RESOURCE: Record<
  UploadCategory,
  "users" | "groups"
> = {
  avatar: "users",
  "payment-proof": "groups",
  "rejection-proof": "groups",
  "disbursement-proof": "groups",
};

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const UPLOAD_MAX_BYTES: Record<UploadCategory, number> = {
  avatar: 2_000_000,
  "payment-proof": 5_000_000,
  "rejection-proof": 5_000_000,
  "disbursement-proof": 5_000_000,
};

export const MIME_TO_EXT: Record<AllowedImageMimeType, "jpg" | "png" | "webp"> =
  {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

export const createPresignedUploadSchema = z
  .object({
    category: z.enum(UPLOAD_CATEGORIES),
    contentType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
    contentLength: z.number().int().positive().max(5_000_000),
    roundId: uuidSchema.optional(),
    paymentId: uuidSchema.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.contentLength > UPLOAD_MAX_BYTES[data.category]) {
      ctx.addIssue({
        code: "custom",
        message: "Image exceeds the allowed file size",
        path: ["contentLength"],
      });
    }

    if (
      (data.category === "payment-proof" ||
        data.category === "disbursement-proof") &&
      !data.roundId
    ) {
      ctx.addIssue({
        code: "custom",
        message: "roundId is required for this upload category",
        path: ["roundId"],
      });
    }

    if (data.category === "rejection-proof" && !data.paymentId) {
      ctx.addIssue({
        code: "custom",
        message: "paymentId is required for this upload category",
        path: ["paymentId"],
      });
    }
  });

export type CreatePresignedUploadDTO = z.infer<
  typeof createPresignedUploadSchema
>;

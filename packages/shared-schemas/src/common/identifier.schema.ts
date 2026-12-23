import { z } from "zod";

export const uuidSchema = z.string().uuid("A valid identifier is required");

const S3_IMAGE_KEY_REGEX =
  /^(users|groups)\/[a-zA-Z0-9_-]+\/(avatar|payment-proof|rejection-proof|disbursement-proof)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

function isValidImageKey(value: string): boolean {
  if (value === "") {
    return true;
  }

  return S3_IMAGE_KEY_REGEX.test(value);
}

export const optionalProofSchema = z
  .string()
  .max(255, "Proof reference is invalid")
  .refine(isValidImageKey, "Invalid uploaded proof image key")
  .optional();

export const safeAvatarUrlSchema = z
  .string()
  .max(255, "Avatar reference is invalid")
  .refine(isValidImageKey, "Invalid uploaded avatar image key")
  .nullable()
  .optional();

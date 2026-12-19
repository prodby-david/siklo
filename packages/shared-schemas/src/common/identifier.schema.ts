import { z } from "zod";

export const uuidSchema = z.string().uuid("A valid identifier is required");

const RASTER_DATA_URL_REGEX =
  /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;

function hasMatchingRasterMagicBytes(mime: string, payload: string): boolean {
  if (mime === "jpeg") {
    return payload.startsWith("/9j/");
  }

  if (mime === "png") {
    return payload.startsWith("iVBORw0KGgo");
  }

  if (mime === "webp") {
    if (!payload.startsWith("UklGR") || payload.length < 16) {
      return false;
    }

    try {
      const header = atob(payload.slice(0, 16));
      return header.slice(0, 4) === "RIFF" && header.slice(8, 12) === "WEBP";
    } catch {
      return false;
    }
  }

  return false;
}

function isValidRasterDataUrl(value: string): boolean {
  if (value === "") {
    return true;
  }

  const match = RASTER_DATA_URL_REGEX.exec(value);
  if (!match) {
    return false;
  }

  return hasMatchingRasterMagicBytes(match[1], match[2]);
}

function createOptionalRasterDataUrlSchema(
  maxLength: number,
  sizeMessage: string,
) {
  return z
    .string()
    .max(maxLength, sizeMessage)
    .refine(
      isValidRasterDataUrl,
      "Image must be a valid JPEG, PNG, or WebP data URL",
    );
}

export const optionalProofSchema = createOptionalRasterDataUrlSchema(
  7_000_000,
  "Proof image is too large",
).optional();

export const safeAvatarUrlSchema = createOptionalRasterDataUrlSchema(
  2_000_000,
  "Avatar image is too large",
)
  .nullable()
  .optional();

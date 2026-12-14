import "server-only"

import sharp from "sharp"

import { uploadRules, type AllowedImageType } from "./config"

/** Detects PNG, JPEG or WebP from the file's first bytes. */
export function sniffImageType(bytes: Uint8Array): AllowedImageType | null {
  const b = bytes
  if (
    b.length >= 8 &&
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
    b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a
  ) {
    return "image/png"
  }
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg"
  if (
    b.length >= 12 &&
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && // RIFF
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 // WEBP
  ) {
    return "image/webp"
  }
  return null
}

export const extensionFor: Record<AllowedImageType, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
}

export type CleanImage = { bytes: Buffer; type: AllowedImageType }

/**
 * Checks size and magic bytes, decodes the image, applies the EXIF rotation,
 * and re-encodes it without any metadata (EXIF, GPS, XMP, ICC are dropped).
 */
export async function cleanReceipt(input: Uint8Array): Promise<CleanImage> {
  if (input.byteLength === 0) throw new ReceiptError("The file is empty.")
  if (input.byteLength > uploadRules.maxBytes) throw new ReceiptError("The file is over 5 MB.")
  const type = sniffImageType(input)
  if (!type) throw new ReceiptError("Upload a PNG, JPG or WebP image.")

  try {
    const image = sharp(input, { failOn: "error", limitInputPixels: 50_000_000 }).rotate()
    const out =
      type === "image/png"
        ? image.png({ compressionLevel: 9 })
        : type === "image/webp"
          ? image.webp({ quality: 90 })
          : image.jpeg({ quality: 90, mozjpeg: true })
    // sharp writes no metadata unless withMetadata()/keepMetadata() is called.
    return { bytes: await out.toBuffer(), type }
  } catch {
    throw new ReceiptError("That image could not be read. Try another screenshot.")
  }
}

export class ReceiptError extends Error {}

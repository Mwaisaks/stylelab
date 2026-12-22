import { PHOTO_GATE_MESSAGES } from "./config";

export type DetectedImageType = "image/jpeg" | "image/png" | "image/heic" | "image/heif";

const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const HEIC_BRANDS = new Set(["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs"]);
const HEIF_BRANDS = new Set(["mif1", "msf1", "heif"]);

function matchesAt(bytes: Uint8Array, pattern: number[], offset = 0): boolean {
  if (bytes.length < offset + pattern.length) return false;
  for (let i = 0; i < pattern.length; i++) {
    if (bytes[offset + i] !== pattern[i]) return false;
  }
  return true;
}

function readAscii(bytes: Uint8Array, start: number, length: number): string {
  let text = "";
  for (let i = 0; i < length; i++) {
    text += String.fromCharCode(bytes[start + i]);
  }
  return text;
}

export function detectImageType(bytes: Uint8Array): DetectedImageType | null {
  if (matchesAt(bytes, JPEG_MAGIC, 0)) return "image/jpeg";
  if (matchesAt(bytes, PNG_MAGIC, 0)) return "image/png";

  // ISO base media file format: bytes 4-7 are "ftyp", bytes 8-11 are the brand.
  if (bytes.length >= 12 && readAscii(bytes, 4, 4) === "ftyp") {
    const brand = readAscii(bytes, 8, 4).toLowerCase();
    if (HEIC_BRANDS.has(brand)) return "image/heic";
    if (HEIF_BRANDS.has(brand)) return "image/heif";
  }

  return null;
}

export function isSupportedImageType(type: string | null | undefined): boolean {
  return (
    type === "image/jpeg" ||
    type === "image/png" ||
    type === "image/heic" ||
    type === "image/heif"
  );
}

export type FileTypeCheck =
  | { ok: true; type: DetectedImageType }
  | { ok: false; code: "unsupported-file"; message: string };

export async function checkFileType(file: Blob): Promise<FileTypeCheck> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (type === null) {
    return { ok: false, code: "unsupported-file", message: PHOTO_GATE_MESSAGES["unsupported-file"] };
  }
  return { ok: true, type };
}

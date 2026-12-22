// Browser-only helper. Uses canvas and a dynamic HEIC import.
import {
  HEIC_TO_JPEG_QUALITY,
  JPEG_MIME_TYPE,
  JPEG_QUALITY_STEPS,
  MAX_LONG_SIDE_PX,
  MAX_OUTPUT_BYTES,
  PHOTO_GATE_MESSAGES,
} from "./config";
import { detectImageType } from "./file-type";

export type PreparedImage = {
  blob: Blob;
  width: number;
  height: number;
  mimeType: typeof JPEG_MIME_TYPE;
};

export class PhotoGateError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "PhotoGateError";
    this.code = code;
  }
}

export function fitWithinMaxSide(
  width: number,
  height: number,
  maxSide = MAX_LONG_SIDE_PX,
): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new RangeError("Image width and height must be positive numbers.");
  }
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob === null) {
          reject(new PhotoGateError("prepare-failed", PHOTO_GATE_MESSAGES["prepare-failed"]));
          return;
        }
        resolve(blob);
      },
      JPEG_MIME_TYPE,
      quality,
    );
  });
}

export async function prepareImage(file: Blob): Promise<PreparedImage> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedType = detectImageType(bytes);

  if (detectedType === null) {
    throw new PhotoGateError("unsupported-file", PHOTO_GATE_MESSAGES["unsupported-file"]);
  }

  // HEIC and HEIF need a converter. Load it only when needed.
  let source: Blob = file;
  if (detectedType === "image/heic" || detectedType === "image/heif") {
    try {
      const { heicTo } = await import("heic-to");
      source = await heicTo({
        blob: file,
        type: "image/jpeg",
        quality: HEIC_TO_JPEG_QUALITY,
      });
    } catch {
      throw new PhotoGateError(
        "heic-convert-failed",
        PHOTO_GATE_MESSAGES["heic-convert-failed"],
      );
    }
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(source, { imageOrientation: "from-image" });
  } catch {
    throw new PhotoGateError("decode-failed", PHOTO_GATE_MESSAGES["decode-failed"]);
  }

  try {
    const target = fitWithinMaxSide(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;

    const context = canvas.getContext("2d");
    if (context === null) {
      throw new PhotoGateError("prepare-failed", PHOTO_GATE_MESSAGES["prepare-failed"]);
    }

    context.drawImage(bitmap, 0, 0, target.width, target.height);

    // Re-encoding through canvas writes a fresh JPEG with no EXIF or other metadata.
    for (const quality of JPEG_QUALITY_STEPS) {
      const blob = await canvasToJpegBlob(canvas, quality);
      if (blob.size <= MAX_OUTPUT_BYTES) {
        return {
          blob,
          width: target.width,
          height: target.height,
          mimeType: JPEG_MIME_TYPE,
        };
      }
    }

    throw new PhotoGateError("too-large", PHOTO_GATE_MESSAGES["too-large"]);
  } finally {
    bitmap.close();
  }
}

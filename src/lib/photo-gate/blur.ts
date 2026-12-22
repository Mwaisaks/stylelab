import {
  BLUR_ANALYSIS_MAX_SIDE_PX,
  BLUR_MIN_LAPLACIAN_VARIANCE,
  PHOTO_GATE_MESSAGES,
} from "./config";
import { assertRgbaImage, type PhotoIssue, type RgbaImage } from "./types";

export type GrayscaleImage = {
  data: Float32Array;
  width: number;
  height: number;
};

// Convert to grayscale and downscale so blur analysis stays fast on big photos.
export function toGrayscaleDownscaled(
  image: RgbaImage,
  maxSide = BLUR_ANALYSIS_MAX_SIDE_PX,
): GrayscaleImage {
  assertRgbaImage(image);
  const { data, width, height } = image;

  const scale = Math.min(1, maxSide / Math.max(width, height));
  const outWidth = Math.max(1, Math.round(width * scale));
  const outHeight = Math.max(1, Math.round(height * scale));
  const out = new Float32Array(outWidth * outHeight);

  for (let y = 0; y < outHeight; y++) {
    const sourceY = Math.min(height - 1, Math.floor(((y + 0.5) * height) / outHeight));
    for (let x = 0; x < outWidth; x++) {
      const sourceX = Math.min(width - 1, Math.floor(((x + 0.5) * width) / outWidth));
      const offset = (sourceY * width + sourceX) * 4;
      out[y * outWidth + x] =
        0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2];
    }
  }

  return { data: out, width: outWidth, height: outHeight };
}

export function laplacianVariance(image: RgbaImage): number {
  const gray = toGrayscaleDownscaled(image);
  const { data, width, height } = gray;

  if (width < 3 || height < 3) return 0;

  let count = 0;
  let sum = 0;
  let sumOfSquares = 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const laplacian =
        data[i - width] + data[i + width] + data[i - 1] + data[i + 1] - 4 * data[i];
      sum += laplacian;
      sumOfSquares += laplacian * laplacian;
      count++;
    }
  }

  if (count === 0) return 0;

  const mean = sum / count;
  return sumOfSquares / count - mean * mean;
}

export function checkBlur(image: RgbaImage): PhotoIssue[] {
  const variance = laplacianVariance(image);
  if (variance < BLUR_MIN_LAPLACIAN_VARIANCE) {
    return [{ code: "blurry", message: PHOTO_GATE_MESSAGES.blurry }];
  }
  return [];
}

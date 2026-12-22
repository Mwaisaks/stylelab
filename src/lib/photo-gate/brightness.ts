import { MAX_MEAN_LUMINANCE, MIN_MEAN_LUMINANCE, PHOTO_GATE_MESSAGES } from "./config";
import { assertRgbaImage, type PhotoIssue, type RgbaImage } from "./types";

export function meanLuminance(image: RgbaImage): number {
  assertRgbaImage(image);
  const { data, width, height } = image;
  const pixelCount = width * height;
  let sum = 0;

  for (let i = 0; i < pixelCount; i++) {
    const offset = i * 4;
    sum += 0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2];
  }

  return sum / pixelCount;
}

export function checkBrightness(image: RgbaImage): PhotoIssue[] {
  const mean = meanLuminance(image);

  if (mean < MIN_MEAN_LUMINANCE) {
    return [{ code: "too-dark", message: PHOTO_GATE_MESSAGES["too-dark"] }];
  }
  if (mean > MAX_MEAN_LUMINANCE) {
    return [{ code: "too-bright", message: PHOTO_GATE_MESSAGES["too-bright"] }];
  }

  return [];
}

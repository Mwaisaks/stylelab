import { checkBlur } from "./blur";
import { checkBrightness } from "./brightness";
import { PHOTO_GATE_MESSAGES } from "./config";
import { isSupportedImageType } from "./file-type";
import { checkOrientation } from "./orientation";
import { checkResolution } from "./resolution";
import { assertRgbaImage, type PhotoCheckResult, type PhotoIssue, type RgbaImage } from "./types";

export type PhotoGateInput = RgbaImage & {
  mimeType?: string | null;
};

export function checkPhoto(input: PhotoGateInput): PhotoCheckResult {
  assertRgbaImage(input);

  const issues: PhotoIssue[] = [];

  if (
    input.mimeType !== undefined &&
    input.mimeType !== null &&
    !isSupportedImageType(input.mimeType)
  ) {
    issues.push({
      code: "unsupported-file",
      message: PHOTO_GATE_MESSAGES["unsupported-file"],
    });
  }

  issues.push(...checkResolution(input.width, input.height));
  issues.push(...checkOrientation(input.width, input.height));
  issues.push(...checkBrightness(input));
  issues.push(...checkBlur(input));

  return { ok: issues.length === 0, issues };
}

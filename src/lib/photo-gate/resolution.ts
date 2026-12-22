import { MIN_LONG_SIDE_PX, MIN_SHORT_SIDE_PX, PHOTO_GATE_MESSAGES } from "./config";
import type { PhotoIssue } from "./types";

export function checkResolution(width: number, height: number): PhotoIssue[] {
  const shortSide = Math.min(width, height);
  const longSide = Math.max(width, height);

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0 ||
    shortSide < MIN_SHORT_SIDE_PX ||
    longSide < MIN_LONG_SIDE_PX
  ) {
    return [{ code: "too-small", message: PHOTO_GATE_MESSAGES["too-small"] }];
  }

  return [];
}

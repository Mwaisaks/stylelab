import { PHOTO_GATE_MESSAGES } from "./config";
import type { PhotoIssue } from "./types";

// Portrait or square is expected. Landscape gets a plain tip.
export function checkOrientation(width: number, height: number): PhotoIssue[] {
  if (height >= width) return [];
  return [{ code: "not-portrait", message: PHOTO_GATE_MESSAGES["not-portrait"] }];
}

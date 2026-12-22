import { expect, test } from "vitest";
import { checkPhoto } from "../../src/lib/photo-gate/check-photo";
import { checkerboardImage, solidImage } from "./helpers";

test("a good portrait photo passes with no issues", () => {
  const image = checkerboardImage(900, 1200, { light: 170, dark: 90, cell: 2 });
  const result = checkPhoto({ ...image, mimeType: "image/jpeg" });
  expect(result).toEqual({ ok: true, issues: [] });
});

test("reports every problem in one pass", () => {
  const image = solidImage(320, 240, 5, 5, 5);
  const result = checkPhoto(image);
  expect(result.ok).toBe(false);
  expect(result.issues.map((issue) => issue.code)).toEqual([
    "too-small",
    "not-portrait",
    "too-dark",
    "blurry",
  ]);
});

test("reports an unsupported file type when mimeType is given", () => {
  const image = checkerboardImage(900, 1200, { light: 170, dark: 90, cell: 2 });
  const result = checkPhoto({ ...image, mimeType: "image/gif" });
  expect(result.ok).toBe(false);
  expect(result.issues.map((issue) => issue.code)).toEqual(["unsupported-file"]);
});

test("messages never comment on the body", () => {
  const image = solidImage(320, 240, 250, 250, 250);
  const result = checkPhoto(image);
  const text = result.issues.map((issue) => issue.message).join(" ").toLowerCase();
  expect(text).not.toContain("slimming");
  expect(text).not.toContain("flattering");
  expect(text).not.toContain("fat");
  expect(text).not.toContain("thin");
});

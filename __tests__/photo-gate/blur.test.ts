import { expect, test } from "vitest";
import {
  checkBlur,
  laplacianVariance,
  toGrayscaleDownscaled,
} from "../../src/lib/photo-gate/blur";
import { BLUR_MIN_LAPLACIAN_VARIANCE } from "../../src/lib/photo-gate/config";
import { checkerboardImage, solidImage } from "./helpers";

test("a flat image has zero Laplacian variance and fails blur check", () => {
  const image = solidImage(64, 64, 128, 128, 128);
  expect(laplacianVariance(image)).toBe(0);

  const issues = checkBlur(image);
  expect(issues).toHaveLength(1);
  expect(issues[0].code).toBe("blurry");
});

test("a sharp checkerboard has high Laplacian variance and passes blur check", () => {
  const image = checkerboardImage(64, 64, { light: 255, dark: 0, cell: 1 });
  const variance = laplacianVariance(image);
  expect(variance).toBeGreaterThan(BLUR_MIN_LAPLACIAN_VARIANCE);
  expect(checkBlur(image)).toEqual([]);
});

test("a blurred checkerboard (soft edges) fails blur check", () => {
  // A checkerboard with wide cells has few edges after downscaling, so variance is low.
  const image = checkerboardImage(64, 64, { light: 140, dark: 120, cell: 32 });
  expect(laplacianVariance(image)).toBeLessThan(BLUR_MIN_LAPLACIAN_VARIANCE);
  expect(checkBlur(image).map((issue) => issue.code)).toEqual(["blurry"]);
});

test("grayscale conversion downscales large images to the analysis size", () => {
  const image = checkerboardImage(800, 1200, { light: 200, dark: 40, cell: 4 });
  const gray = toGrayscaleDownscaled(image, 256);
  expect(gray.width).toBeLessThanOrEqual(256);
  expect(gray.height).toBeLessThanOrEqual(256);
  expect(gray.height).toBeGreaterThan(gray.width);
  expect(gray.data).toHaveLength(gray.width * gray.height);
});

test("a tiny image with no interior pixels counts as blurry", () => {
  const image = solidImage(2, 2, 100, 100, 100);
  expect(checkBlur(image).map((issue) => issue.code)).toEqual(["blurry"]);
});

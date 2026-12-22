import { expect, test } from "vitest";
import { checkBrightness, meanLuminance } from "../../src/lib/photo-gate/brightness";
import { MAX_MEAN_LUMINANCE, MIN_MEAN_LUMINANCE } from "../../src/lib/photo-gate/config";
import { solidImage } from "./helpers";

test("mid-gray image passes the brightness check", () => {
  const image = solidImage(32, 32, 128, 128, 128);
  expect(meanLuminance(image)).toBeCloseTo(128, 5);
  expect(checkBrightness(image)).toEqual([]);
});

test("a dark image fails with too-dark", () => {
  const image = solidImage(32, 32, 10, 10, 10);
  expect(meanLuminance(image)).toBeLessThan(MIN_MEAN_LUMINANCE);

  const issues = checkBrightness(image);
  expect(issues).toHaveLength(1);
  expect(issues[0].code).toBe("too-dark");
  expect(issues[0].message).toMatch(/dark/i);
});

test("a bright image fails with too-bright", () => {
  const image = solidImage(32, 32, 245, 245, 245);
  expect(meanLuminance(image)).toBeGreaterThan(MAX_MEAN_LUMINANCE);

  const issues = checkBrightness(image);
  expect(issues).toHaveLength(1);
  expect(issues[0].code).toBe("too-bright");
  expect(issues[0].message).toMatch(/bright/i);
});

test("uses luminance weights for colour, not a plain RGB average", () => {
  const green = solidImage(16, 16, 0, 255, 0);
  const blue = solidImage(16, 16, 0, 0, 255);
  expect(meanLuminance(green)).toBeGreaterThan(meanLuminance(blue));
  expect(meanLuminance(green)).toBeCloseTo(0.587 * 255, 1);
  expect(meanLuminance(blue)).toBeCloseTo(0.114 * 255, 1);
});

test("rejects pixel data that is too short", () => {
  const image = { data: new Uint8ClampedArray(4), width: 10, height: 10 };
  expect(() => meanLuminance(image)).toThrow(/Pixel data/);
});

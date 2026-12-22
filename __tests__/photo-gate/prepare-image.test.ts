import { expect, test } from "vitest";
import {
  MAX_LONG_SIDE_PX,
  MAX_OUTPUT_BYTES,
  JPEG_QUALITY_STEPS,
} from "../../src/lib/photo-gate/config";
import { PhotoGateError, fitWithinMaxSide, prepareImage } from "../../src/lib/photo-gate/prepare-image";
import { asciiBytes } from "./helpers";

test("fitWithinMaxSide keeps small images unchanged", () => {
  expect(fitWithinMaxSide(1200, 1600)).toEqual({ width: 1200, height: 1600 });
  expect(fitWithinMaxSide(1600, 1000)).toEqual({ width: 1600, height: 1000 });
});

test("fitWithinMaxSide shrinks the long side to the limit and keeps the ratio", () => {
  expect(fitWithinMaxSide(3200, 2400)).toEqual({ width: 1600, height: 1200 });
  expect(fitWithinMaxSide(3000, 1000)).toEqual({ width: 1600, height: 533 });
  expect(fitWithinMaxSide(1000, 4000)).toEqual({ width: 400, height: 1600 });
  expect(fitWithinMaxSide(10000, 10000)).toEqual({ width: 1600, height: 1600 });
});

test("fitWithinMaxSide rejects invalid sizes", () => {
  expect(() => fitWithinMaxSide(0, 100)).toThrow(/positive/);
  expect(() => fitWithinMaxSide(100, Number.NaN)).toThrow(/positive/);
});

test("config keeps output under 3.8 MB and uses the 1600 px limit", () => {
  expect(MAX_LONG_SIDE_PX).toBe(1600);
  expect(MAX_OUTPUT_BYTES).toBeLessThanOrEqual(3.8 * 1024 * 1024);
  expect(MAX_OUTPUT_BYTES).toBeGreaterThan(3.7 * 1024 * 1024);
});

test("JPEG quality steps go down and stay between 0 and 1", () => {
  for (let i = 0; i < JPEG_QUALITY_STEPS.length; i++) {
    expect(JPEG_QUALITY_STEPS[i]).toBeGreaterThan(0);
    expect(JPEG_QUALITY_STEPS[i]).toBeLessThanOrEqual(1);
    if (i > 0) expect(JPEG_QUALITY_STEPS[i]).toBeLessThan(JPEG_QUALITY_STEPS[i - 1]);
  }
});

test("prepareImage rejects an unsupported file with a plain message", async () => {
  const bytes = new Uint8Array(asciiBytes("GIF89a...."));
  const fakeFile = {
    arrayBuffer: async () => bytes.buffer,
  } as unknown as Blob;

  await expect(prepareImage(fakeFile)).rejects.toMatchObject({
    name: "PhotoGateError",
    code: "unsupported-file",
  });
  await expect(prepareImage(fakeFile)).rejects.toBeInstanceOf(PhotoGateError);
  await expect(prepareImage(fakeFile)).rejects.toThrow(/not a photo we can read/);
});

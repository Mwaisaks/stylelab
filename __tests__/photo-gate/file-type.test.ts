import { expect, test } from "vitest";
import { checkFileType, detectImageType } from "../../src/lib/photo-gate/file-type";
import { asciiBytes } from "./helpers";

function jpegBytes() {
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, ...asciiBytes("JFIF")]);
}

function pngBytes() {
  return new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
}

function ftypBytes(brand: string) {
  return new Uint8Array([0x00, 0x00, 0x00, 0x18, ...asciiBytes("ftyp"), ...asciiBytes(brand)]);
}

test("detects JPEG by magic bytes", () => {
  expect(detectImageType(jpegBytes())).toBe("image/jpeg");
});

test("detects PNG by magic bytes", () => {
  expect(detectImageType(pngBytes())).toBe("image/png");
});

test("detects HEIC brands", () => {
  expect(detectImageType(ftypBytes("heic"))).toBe("image/heic");
  expect(detectImageType(ftypBytes("heix"))).toBe("image/heic");
  expect(detectImageType(ftypBytes("hevc"))).toBe("image/heic");
});

test("detects HEIF brands", () => {
  expect(detectImageType(ftypBytes("mif1"))).toBe("image/heif");
  expect(detectImageType(ftypBytes("msf1"))).toBe("image/heif");
});

test("rejects other file types", () => {
  expect(detectImageType(new Uint8Array(asciiBytes("GIF89a....")))).toBeNull();
  expect(detectImageType(new Uint8Array(asciiBytes("%PDF-1.7")))).toBeNull();
  expect(detectImageType(ftypBytes("avif"))).toBeNull();
  expect(detectImageType(new Uint8Array([0xff, 0xd8]))).toBeNull();
  expect(detectImageType(new Uint8Array([]))).toBeNull();
});

test("checkFileType rejects an unsupported file with a plain message", async () => {
  const file = new File([new Uint8Array(asciiBytes("GIF89a...."))], "photo.gif");
  const result = await checkFileType(file);
  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.code).toBe("unsupported-file");
    expect(result.message).toContain("JPEG, PNG or HEIC");
  }
});

test("checkFileType accepts a JPEG file", async () => {
  const file = new File([jpegBytes()], "photo.heic", { type: "text/plain" });
  const result = await checkFileType(file);
  expect(result).toEqual({ ok: true, type: "image/jpeg" });
});

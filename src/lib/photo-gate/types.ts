export type PixelData = Uint8ClampedArray | Uint8Array | number[];

export type RgbaImage = {
  data: PixelData;
  width: number;
  height: number;
};

export type PhotoIssueCode =
  | "unsupported-file"
  | "too-small"
  | "not-portrait"
  | "too-dark"
  | "too-bright"
  | "blurry";

export type PhotoIssue = {
  code: PhotoIssueCode;
  message: string;
};

export type PhotoCheckResult = {
  ok: boolean;
  issues: PhotoIssue[];
};

export function assertRgbaImage(image: RgbaImage): void {
  const { data, width, height } = image;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new RangeError("Image width and height must be positive integers.");
  }
  if (data.length < width * height * 4) {
    throw new RangeError("Pixel data must have at least width * height * 4 values.");
  }
}

// Photo gate thresholds. These are placeholders to tune with real photos later.

// prepareImage
export const MAX_LONG_SIDE_PX = 1600;
export const MAX_OUTPUT_BYTES = Math.floor(3.8 * 1024 * 1024);
export const HEIC_TO_JPEG_QUALITY = 0.92;
export const JPEG_QUALITY_STEPS = [0.9, 0.82, 0.74, 0.65, 0.55, 0.45] as const;
export const JPEG_MIME_TYPE = "image/jpeg";

// Resolution check
export const MIN_SHORT_SIDE_PX = 600;
export const MIN_LONG_SIDE_PX = 800;

// Blur check (variance of the Laplacian on a downscaled grayscale image)
export const BLUR_ANALYSIS_MAX_SIDE_PX = 256;
export const BLUR_MIN_LAPLACIAN_VARIANCE = 60;

// Brightness check (mean luminance, 0 to 255)
export const MIN_MEAN_LUMINANCE = 50;
export const MAX_MEAN_LUMINANCE = 215;

// Plain, friendly messages. Never comment on the person's body.
export const PHOTO_GATE_MESSAGES = {
  "unsupported-file": "This file is not a photo we can read. Choose a JPEG, PNG or HEIC photo.",
  "too-small": "This photo is quite small. Use the original photo from your camera, not a screenshot.",
  "not-portrait":
    "Turn the photo upright. Hold the phone upright and stand back so your whole body fits.",
  "too-dark": "This photo is too dark. Face a window or turn on a light.",
  "too-bright": "This photo is too bright. Step out of direct sun or strong light.",
  blurry: "This photo is blurry. Hold the phone steady and keep your hands still.",
  "heic-convert-failed":
    "We could not open this HEIC photo. Set your phone camera format to Most Compatible and take the photo again.",
  "decode-failed": "We could not open this photo. Try another photo.",
  "too-large": "This photo is too large to prepare. Try a photo with a smaller file size.",
  "prepare-failed": "We could not prepare this photo. Try again.",
} as const;

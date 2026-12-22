export function solidImage(
  width: number,
  height: number,
  r: number,
  g: number,
  b: number,
  a = 255,
) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const offset = i * 4;
    data[offset] = r;
    data[offset + 1] = g;
    data[offset + 2] = b;
    data[offset + 3] = a;
  }
  return { data, width, height };
}

export function checkerboardImage(
  width: number,
  height: number,
  options: { light?: number; dark?: number; cell?: number } = {},
) {
  const { light = 255, dark = 0, cell = 1 } = options;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const isLight = (Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0;
      const value = isLight ? light : dark;
      const offset = (y * width + x) * 4;
      data[offset] = value;
      data[offset + 1] = value;
      data[offset + 2] = value;
      data[offset + 3] = 255;
    }
  }
  return { data, width, height };
}

export function asciiBytes(text: string): number[] {
  return Array.from(text, (character) => character.charCodeAt(0));
}

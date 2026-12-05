import { validHex } from "./color";
export type PhotoFinish = "gloss" | "metallic" | "matte";
export function recolorPhoto(
  source: Uint8ClampedArray,
  mask: Uint8ClampedArray,
  hex: string,
  finish: PhotoFinish,
): Uint8ClampedArray<ArrayBuffer> {
  if (!validHex(hex) || source.length !== mask.length || source.length % 4)
    throw Error("Date de simulare invalide.");
  const result = new Uint8ClampedArray(source);
  if (hex.toUpperCase() === "#111318" && finish === "gloss") return result;
  const target = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (let i = 0; i < source.length; i += 4) {
    const coverage = mask[i + 3] / 255;
    if (!coverage || !source[i + 3]) continue;
    const l =
      (0.2126 * source[i] + 0.7152 * source[i + 1] + 0.0722 * source[i + 2]) /
      255;
    // Retain photographic shading; a black source cannot reveal a true paint response.
    const shade = 0.28 + 0.72 * Math.pow(l, 0.38);
    const reflection =
      Math.max(0, l - 0.2) *
      (finish === "matte" ? 0.12 : finish === "metallic" ? 0.65 : 0.48);
    const contrast = finish === "matte" ? 0.83 : 1;
    for (let c = 0; c < 3; c++) {
      const painted = Math.min(
        255,
        target[c] * (shade * contrast + (1 - contrast) * 0.5) +
          255 * reflection,
      );
      result[i + c] = source[i + c] * (1 - coverage) + painted * coverage;
    }
  }
  return result;
}

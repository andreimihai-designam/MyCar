import { describe, it, expect } from "vitest";
import { recolorPhoto } from "../src/studio/recolor";
describe("photographic body recoloring", () => {
  it("preserves every unmasked pixel and every alpha byte", () => {
    const source = new Uint8ClampedArray([
      10, 15, 20, 255, 90, 100, 110, 255, 0, 0, 0, 0,
    ]);
    const mask = new Uint8ClampedArray([
      0, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 255,
    ]);
    const result = recolorPhoto(source, mask, "#C72B36", "gloss");
    expect(result.slice(0, 3)).not.toEqual(source.slice(0, 3));
    expect(result.slice(4)).toEqual(source.slice(4));
    expect(result[3]).toBe(255);
    expect(source[0]).toBe(10);
  });
  it("restores original pixels for original black and glossy finish", () => {
    const s = new Uint8ClampedArray([31, 42, 51, 255]);
    expect(
      recolorPhoto(
        s,
        new Uint8ClampedArray([0, 0, 0, 255]),
        "#111318",
        "gloss",
      ),
    ).toEqual(s);
  });
  it("keeps photographic shading in painted areas", () => {
    const s = new Uint8ClampedArray([10, 10, 10, 255, 100, 100, 100, 255]);
    const m = new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 255]);
    const r = recolorPhoto(s, m, "#C72B36", "gloss");
    expect(r[0]).toBeLessThan(r[4]);
    expect(r[0]).toBeGreaterThan(r[1]);
  });
  it("validates paint and mask dimensions", () => {
    expect(() =>
      recolorPhoto(
        new Uint8ClampedArray(4),
        new Uint8ClampedArray(8),
        "#C72B36",
        "gloss",
      ),
    ).toThrow();
    expect(() =>
      recolorPhoto(
        new Uint8ClampedArray(4),
        new Uint8ClampedArray(4),
        "invalid",
        "gloss",
      ),
    ).toThrow();
  });
});

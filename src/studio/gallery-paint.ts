import { drawGalleryPaintMask } from "./paint-mask";
import { recolorPhoto } from "./recolor";
import type { PhotoAngle } from "./photo-views";
export function createGalleryPainter(root: HTMLElement) {
  const cache = new Map<
    PhotoAngle,
    {
      source: ImageData;
      mask: ImageData;
      canvas: HTMLCanvasElement;
      context: CanvasRenderingContext2D;
      hex: string;
    }
  >();
  let disposed = false;
  return {
    async paint(angle: PhotoAngle, hex: string) {
      const frame = root.querySelector<HTMLElement>(`[data-frame="${angle}"]`)!;
      const image = frame.querySelector<HTMLImageElement>("img")!;
      await image.decode();
      if (disposed) return;
      if (hex.toUpperCase() === "#111318") {
        image.hidden = false;
        frame.querySelector("canvas")?.setAttribute("hidden", "");
        return;
      }
      let item = cache.get(angle);
      if (!item) {
        const ratio = Math.min(1, 1800 / image.naturalWidth);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.naturalWidth * ratio);
        canvas.height = Math.round(image.naturalHeight * ratio);
        canvas.setAttribute(
          "aria-label",
          `Fotografia mașinii, culoare simulată ${hex}`,
        );
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context)
          throw Error("Browserul nu poate afișa simularea culorii.");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const source = context.getImageData(0, 0, canvas.width, canvas.height);
        drawGalleryPaintMask(
          context,
          angle,
          canvas.width,
          canvas.height,
          source,
        );
        const mask = context.getImageData(0, 0, canvas.width, canvas.height);
        item = { source, mask, canvas, context, hex: "" };
        cache.set(angle, item);
        frame.append(canvas);
      }
      if (disposed) return;
      if (item.hex !== hex) {
        item.context.putImageData(
          new ImageData(
            recolorPhoto(item.source.data, item.mask.data, hex, "gloss"),
            item.canvas.width,
            item.canvas.height,
          ),
          0,
          0,
        );
        item.hex = hex;
        item.canvas.setAttribute(
          "aria-label",
          `Fotografia mașinii, culoare simulată ${hex}`,
        );
      }
      image.hidden = true;
      item.canvas.hidden = false;
    },
    dispose() {
      disposed = true;
      for (const item of cache.values()) {
        item.canvas.remove();
        item.canvas.width = 0;
      }
      cache.clear();
    },
  };
}

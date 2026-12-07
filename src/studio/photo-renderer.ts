import { photoViews } from "./photo-views";
import { drawGalleryPaintMask } from "./paint-mask";
import { recolorPhoto, type PhotoFinish } from "./recolor";
import type { SceneController } from "./scene";
export async function createPhotoScene(
  host: HTMLElement,
  initialColor: string,
  initialFinish: PhotoFinish,
): Promise<SceneController> {
  const images = await Promise.all(
    photoViews.map(async (view) => {
      const img = new Image();
      img.src = `${import.meta.env.BASE_URL}car-views/${view.file}.png`;
      await img.decode();
      return img;
    }),
  );
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 600;
  canvas.tabIndex = 0;
  canvas.setAttribute(
    "aria-label",
    "Fotografia mașinii recolorată. Săgeți stânga/dreapta: unghi. Plus și minus: zoom. Home: vedere inițială.",
  );
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Simularea foto necesită Canvas 2D.");
  const work = document.createElement("canvas");
  work.width = 1200;
  work.height = 600;
  const wc = work.getContext("2d", { willReadFrequently: true });
  const mask = document.createElement("canvas");
  mask.width = 1200;
  mask.height = 600;
  const mc = mask.getContext("2d", { willReadFrequently: true });
  if (!wc || !mc)
    throw Error("Fotografia nu poate fi procesată în acest browser.");
  const frames = images.map((img, i) => {
    work.width = mask.width = img.naturalWidth;
    work.height = mask.height = img.naturalHeight;
    wc.drawImage(img, 0, 0);
    const source = wc.getImageData(0, 0, work.width, work.height);
    drawGalleryPaintMask(
      mc,
      photoViews[i].file,
      work.width,
      work.height,
      source,
    );
    return { source, mask: mc.getImageData(0, 0, work.width, work.height) };
  });
  canvas.width = 1800;
  canvas.height = 1000;
  host.append(canvas);
  const label = document.createElement("p");
  label.className = "paint-angle";
  label.setAttribute("aria-live", "polite");
  host.append(label);
  let index = 0,
    color = initialColor,
    finish = initialFinish,
    scale = 1,
    disposed = false,
    frame = 0;
  const abort = new AbortController();
  const signal = abort.signal;
  function render() {
    if (disposed) return;
    frame = 0;
    const image = frames[index];
    work.width = image.source.width;
    work.height = image.source.height;
    wc!.putImageData(
      new ImageData(
        recolorPhoto(image.source.data, image.mask.data, color, finish),
        work.width,
        work.height,
      ),
      0,
      0,
    );
    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    ctx!.save();
    ctx!.translate(canvas.width / 2, canvas.height / 2 - 25);
    ctx!.scale(scale, scale);
    const fit = Math.min(1740 / work.width, 850 / work.height);
    const w = work.width * fit,
      h = work.height * fit;
    ctx!.drawImage(work, -w / 2, -h / 2, w, h);
    ctx!.restore();
    host.dataset.paint = color.toUpperCase();
    host.dataset.finish = finish;
    host.dataset.angle = photoViews[index].file;
    label.textContent = `${photoViews[index].label} · ${index + 1} / ${photoViews.length} · fotografie reală`;
  }
  const schedule = () => {
    if (!disposed && !frame) frame = requestAnimationFrame(render);
  };
  const rotate = (angle: number) => {
    index =
      (index + (angle < 0 ? -1 : 1) + photoViews.length) % photoViews.length;
    schedule();
  };
  const zoom = (factor: number) => {
    scale = Math.max(0.8, Math.min(1.7, scale / factor));
    schedule();
  };
  canvas.addEventListener(
    "keydown",
    (e) => {
      if (["ArrowLeft", "ArrowRight", "+", "-", "Home"].includes(e.key)) {
        e.preventDefault();
        if (e.key === "ArrowLeft") rotate(-1);
        if (e.key === "ArrowRight") rotate(1);
        if (e.key === "+") zoom(0.9);
        if (e.key === "-") zoom(1.1);
        if (e.key === "Home") {
          index = 0;
          scale = 1;
          schedule();
        }
      }
    },
    { signal },
  );
  let pointer: number | null = null,
    x = 0,
    y = 0;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      pointer = e.pointerId;
      x = e.clientX;
      y = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (pointer !== e.pointerId) return;
      pointer = null;
      const dx = e.clientX - x,
        dy = e.clientY - y;
      if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy) * 1.2)
        rotate(dx < 0 ? 1 : -1);
      if (canvas.hasPointerCapture(e.pointerId))
        canvas.releasePointerCapture(e.pointerId);
    },
    { signal },
  );
  canvas.addEventListener(
    "pointercancel",
    () => {
      pointer = null;
    },
    { signal },
  );
  render();
  return {
    setColor: (v) => {
      color = v;
      schedule();
    },
    setFinish: (v) => {
      finish = v;
      schedule();
    },
    rotate,
    zoom,
    reset: () => {
      index = 0;
      scale = 1;
      schedule();
    },
    setAutoRotate: () => {},
    dispose: () => {
      disposed = true;
      abort.abort();
      if (frame) cancelAnimationFrame(frame);
      canvas.remove();
      label.remove();
      work.width = mask.width = canvas.width = 0;
    },
  };
}

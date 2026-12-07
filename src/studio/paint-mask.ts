import { photoGeometry } from "./photo-geometry";
import type { PhotoAngle } from "./photo-views";
// Foreground coverage with hand-traced protected parts in each reference frame.
// Protected holes are subtracted before a paint operation. No source pixels are overwritten.
export const paintPaths: Record<
  PhotoAngle,
  { body: string; protected: string }
> = {
  quarter: {
    body: "M0 0H1774V887H0Z",
    protected:
      "M209 249 Q232 175 269 110 Q285 84 342 79 L465 77 Q580 81 628 116 Q653 145 671 181 L688 317 L437 278 Z M651 101 Q813 87 1008 124 Q1087 150 1265 250 L1286 276 Q1030 307 748 297 Q691 268 651 101 Z M537 282 L677 285 L675 299 L539 296 Z M85 529 Q77 446 116 414 Q160 384 200 403 Q236 423 251 470 Q277 520 283 581 L282 616 Q280 640 265 665 Q250 693 218 698 Q170 705 130 680 Q98 650 85 529 Z M719 671 Q717 552 781 506 Q827 471 874 482 Q951 493 990 558 Q1020 613 1020 700 L1012 790 Q994 837 969 851 Q928 870 876 861 Q817 856 781 817 Q735 767 719 671 Z M1007 708 L1032 712 L1032 794 L1008 802 Z M1384 590 L1628 570 L1634 670 L1387 687 Z M1450 527 a43 58 0 1 0 86 0 a43 58 0 1 0 -86 0 M1016 437 Q1055 425 1117 446 L1235 498 L1311 545 L1307 562 L1170 552 L1062 521 Z M1636 468 L1672 502 L1677 544 L1635 543 Z M1306 511 L1631 497 L1640 551 L1307 565 Z M1334 673 L1654 648 L1661 714 L1383 760 L1320 748 Z M1105 663 L1262 678 L1290 729 L1268 750 L1121 712 Z M87 247 L121 243 L115 325 L82 325 Z",
  },
  left: {
    body: "M0 0H1200V600H0Z",
    protected:
      "M223 398 a82 82 0 1 0 164 0 a82 82 0 1 0 -164 0 M853 397 a82 82 0 1 0 164 0 a82 82 0 1 0 -164 0 M396 245 Q430 203 478 175 Q540 140 634 142 L644 145 L641 244 Z M641 136 L695 136 L697 246 L641 248 Z M695 140 L890 145 Q921 151 932 180 L941 225 Q915 235 695 244 Z M139 298 Q158 275 209 257 L215 269 Q206 303 188 311 L142 321 Z M1030 240 L1055 244 L1063 286 L1056 306 L1028 306 Z M126 352 L191 353 L194 405 L128 408 Z M433 248 L480 242 L481 250 L433 256 Z",
  },
  right: {
    body: "M0 0H1200V600H0Z",
    protected:
      "M192 397 a83 82 0 1 0 166 0 a83 82 0 1 0 -166 0 M827 397 a84 82 0 1 0 168 0 a84 82 0 1 0 -168 0 M542 142 Q631 145 697 170 L779 227 L776 245 L543 233 Z M518 133 L542 134 L543 243 L519 240 Z M327 143 L516 138 L519 235 L295 231 Q281 210 294 176 Z M984 279 Q1016 287 1051 310 L1056 326 L1008 321 L987 305 Z M144 239 L166 240 L181 276 L175 291 L141 290 Z M1034 357 L1074 358 L1074 399 L1033 404 Z M724 262 L771 266 L776 275 L724 271 Z",
  },
  front: {
    body: "M0 0H1200V600H0Z",
    protected:
      "M435 231 Q442 184 479 148 Q599 136 722 148 Q748 177 763 231 Z M395 302 Q408 275 433 283 L459 296 L485 322 L476 338 L421 334 L399 325 Z M716 320 L738 296 Q776 269 798 295 L802 326 L777 336 L722 339 Z M490 319 H711 V340 H487 Z M577 322 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 M521 352 H682 V395 H521 Z M487 394 L714 394 L705 430 L498 430 Z M393 393 L473 392 L478 422 L398 418 Z M724 392 L806 393 L802 419 L720 422 Z M381 425 L427 437 L427 473 Q424 479 418 479 H392 Q382 478 381 470 Z M773 438 L819 424 L820 469 Q819 479 810 479 H783 Q775 479 774 471 Z M375 222 L417 222 L417 230 L375 230 Z M785 222 L828 222 L828 231 L785 235 Z",
  },
  rear: {
    body: "M0 0H1200V600H0Z",
    protected:
      "M477 168 Q597 155 717 170 L744 228 L452 228 Z M551 141 H647 V155 H551 Z M405 250 L445 247 L494 258 L505 277 L503 297 L403 296 Z M705 256 L745 249 L784 247 L794 294 L698 297 L696 278 Z M518 351 H682 V394 H518 Z M459 424 Q596 409 733 424 L752 438 H448 Z M401 398 L452 398 L445 413 L406 411 Z M749 398 L799 398 L791 414 L754 414 Z M583 278 a17 17 0 1 0 34 0 a17 17 0 1 0 -34 0 M391 425 L444 432 L443 474 Q443 480 436 480 H405 Q392 479 391 470 Z M751 432 L810 425 L810 470 Q809 480 799 480 H760 Q751 479 751 470 Z",
  },
};
const mirrorPaint: Partial<Record<PhotoAngle, string>> = {
  quarter:
    "M537 275 Q534 263 558 253 Q592 236 635 254 L674 279 L674 285 L537 279 Z M539 297 L674 302 L673 315 L548 307 Z",
  left: "M433 244 Q435 229 455 225 Q474 222 486 240 L485 245 L434 251 Z M434 258 L480 253 L478 263 L447 267 Z",
  right:
    "M722 260 Q721 242 745 242 Q765 245 777 265 L775 268 L723 264 Z M724 273 L776 276 L769 284 L735 282 Z",
};
export function drawPaintMask(
  context: CanvasRenderingContext2D,
  angle: PhotoAngle,
) {
  context.clearRect(0, 0, 1200, 600);
  context.fillStyle = "#fff";
  context.fill(new Path2D(paintPaths[angle].body));
  context.globalCompositeOperation = "destination-out";
  for (const part of paintPaths[angle].protected.match(/M[^M]+/g) || [])
    context.fill(new Path2D(part));
  context.globalCompositeOperation = "source-over";
  if (mirrorPaint[angle]) context.fill(new Path2D(mirrorPaint[angle]));
}

export function drawGalleryPaintMask(
  context: CanvasRenderingContext2D,
  angle: PhotoAngle,
  width: number,
  height: number,
  source?: ImageData,
) {
  const g = photoGeometry[angle];
  context.clearRect(0, 0, width, height);
  context.save();
  context.scale(width / g.width, height / g.height);
  context.translate(-g.offsetX * g.scale, -g.offsetY * g.scale);
  context.scale(g.scale, g.scale);
  context.fillStyle = "#fff";
  context.fill(new Path2D(paintPaths[angle].body));
  context.globalCompositeOperation = "destination-out";
  for (const part of paintPaths[angle].protected.match(/M[^M]+/g) || [])
    context.fill(new Path2D(part));
  context.globalCompositeOperation = "source-over";
  if (mirrorPaint[angle]) context.fill(new Path2D(mirrorPaint[angle]));
  context.restore();
  // Preserve actual chrome letters, rather than black rectangles around them.
  if (angle === "rear" && source) {
    const mask = context.getImageData(0, 0, width, height);
    for (const [x, y, w, h] of [
      [426, 302, 56, 15],
      [715, 302, 30, 15],
    ]) {
      const x0 = Math.max(
          0,
          Math.floor(((x - g.offsetX) * g.scale * width) / g.width),
        ),
        y0 = Math.max(
          0,
          Math.floor(((y - g.offsetY) * g.scale * height) / g.height),
        );
      const x1 = Math.min(
          width,
          Math.ceil(((x + w - g.offsetX) * g.scale * width) / g.width),
        ),
        y1 = Math.min(
          height,
          Math.ceil(((y + h - g.offsetY) * g.scale * height) / g.height),
        );
      for (let py = y0; py < y1; py++)
        for (let px = x0; px < x1; px++) {
          const i = (py * width + px) * 4;
          if (
            Math.min(source.data[i], source.data[i + 1], source.data[i + 2]) >
            90
          )
            mask.data[i + 3] = 0;
        }
    }
    context.putImageData(mask, 0, 0);
  }
}

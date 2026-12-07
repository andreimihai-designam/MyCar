import { test, expect } from "@playwright/test";
import { photoGeometry } from "../../src/studio/photo-geometry";
const points = {
  quarter: {
    body: [
      [930, 80],
      [1160, 385],
      [540, 560],
      [540, 690],
      [597, 270],
      [790, 490],
      [165, 390],
      [1655, 600],
    ],
    protected: [
      [900, 200],
      [855, 690],
      [260, 660],
      [990, 790],
      [1490, 630],
      [1490, 550],
    ],
    shadow: [
      [325, 690],
      [350, 670],
      [1100, 820],
    ],
  },
  left: {
    body: [
      [775, 125],
      [947, 199],
      [280, 267],
      [600, 418],
      [305, 311],
      [452, 237],
    ],
    protected: [
      [550, 190],
      [305, 398],
      [1040, 277],
    ],
    shadow: [
      [235, 458],
      [1003, 458],
      [600, 435],
    ],
  },
  front: {
    body: [
      [600, 135],
      [600, 270],
      [395, 216],
      [391, 350],
      [700, 380],
    ],
    protected: [
      [600, 190],
      [425, 308],
      [600, 370],
      [600, 328],
      [400, 463],
    ],
    shadow: [
      [450, 465],
      [600, 465],
    ],
  },
  right: {
    body: [
      [440, 122],
      [254, 196],
      [275, 308],
      [911, 310],
      [600, 420],
      [749, 252],
    ],
    protected: [
      [600, 190],
      [911, 397],
      [155, 265],
    ],
    shadow: [
      [998, 460],
      [1005, 450],
      [600, 435],
    ],
  },
  rear: {
    body: [
      [600, 138],
      [640, 310],
      [490, 380],
      [399, 342],
      [600, 400],
    ],
    protected: [
      [600, 190],
      [440, 275],
      [600, 370],
      [415, 465],
    ],
    shadow: [
      [450, 470],
      [600, 448],
    ],
  },
} as const;
test("all photo angles recolor roof, fenders, mirrors, sills and bumpers without shadow remnants", async ({
  page,
}, info) => {
  await page.goto("./");
  const orbit = page.locator(".photo-orbit");
  for (const color of ["#C72B36", "#245B98"]) {
    await page.locator(".gallery-palette > summary").click();
    await page.getByLabel("Alege culoarea caroseriei").fill(color);
    await expect(orbit).toHaveAttribute("data-paint", color);
    await page.keyboard.press("Escape");
    for (const angle of [
      "quarter",
      "left",
      "front",
      "right",
      "rear",
    ] as const) {
      const labels = {
        quarter: "Față · perspectivă",
        left: "Lateral stânga",
        front: "Față",
        right: "Lateral dreapta",
        rear: "Spate",
      };
      await page
        .getByRole("button", { name: labels[angle], exact: true })
        .click();
      await expect(orbit).toHaveAttribute("data-view", angle);
      await expect(orbit).toHaveAttribute("data-animating", "false");
      const samples = await page.locator(`[data-frame="${angle}"]`).evaluate(
        (frame, { g, points }) => {
          const painted = frame.querySelector<HTMLCanvasElement>("canvas")!;
          const img = frame.querySelector<HTMLImageElement>("img")!;
          const ref = document.createElement("canvas");
          ref.width = painted.width;
          ref.height = painted.height;
          const original = ref.getContext("2d", { willReadFrequently: true })!;
          original.drawImage(img, 0, 0, ref.width, ref.height);
          const ctx = painted.getContext("2d")!;
          const pixel = (c: CanvasRenderingContext2D, p: readonly number[]) =>
            Array.from(
              c.getImageData(
                ((p[0] - g.offsetX) * g.scale * ref.width) / g.width,
                ((p[1] - g.offsetY) * g.scale * ref.height) / g.height,
                1,
                1,
              ).data,
            );
          return {
            body: points.body.map((p) => ({
              p,
              before: pixel(original, p),
              after: pixel(ctx, p),
            })),
            protected: points.protected.map((p) => ({
              p,
              before: pixel(original, p),
              after: pixel(ctx, p),
            })),
            shadow: points.shadow.map((p) => ({
              p,
              pixel: pixel(original, p),
            })),
          };
        },
        { g: photoGeometry[angle], points: points[angle] },
      );
      for (const sample of samples.body) {
        expect(
          sample.before[3],
          `${angle} body alpha ${sample.p}`,
        ).toBeGreaterThan(200);
        expect(sample.after, `${angle} body ${sample.p}`).not.toEqual(
          sample.before,
        );
        if (color === "#C72B36")
          expect(sample.after[0], `${angle} red ${sample.p}`).toBeGreaterThan(
            sample.after[1],
          );
        else
          expect(sample.after[2], `${angle} blue ${sample.p}`).toBeGreaterThan(
            sample.after[0],
          );
      }
      for (const sample of samples.protected) {
        expect(
          sample.before[3],
          `${angle} protected alpha ${sample.p}`,
        ).toBeGreaterThan(200);
        expect(sample.after, `${angle} protected ${sample.p}`).toEqual(
          sample.before,
        );
      }
      for (const sample of samples.shadow)
        expect(sample.pixel[3], `${angle} shadow ${sample.p}`).toBe(0);
      if (color === "#C72B36")
        await page.locator(".care-gallery").screenshot({
          path: info.outputPath(`corrected-${angle}.png`),
          style: "#toast {visibility:hidden!important}",
        });
    }
  }
});
test("gallery slides horizontally in both directions and settles after rapid navigation", async ({
  page,
}) => {
  await page.goto("./");
  const orbit = page.locator(".photo-orbit");
  await expect(orbit).toHaveAttribute("data-paint", "#111318");
  await page
    .getByRole("button", { name: "Fotografia următoare", exact: true })
    .click();
  await expect(orbit).toHaveAttribute("data-view", "left");
  await expect(orbit).toHaveAttribute("data-animating", "true");
  const enter = await page.locator("[data-frame=left]").evaluate((el) =>
    el.getAnimations().map((a) => ({
      frames: (a.effect as KeyframeEffect)
        .getKeyframes()
        .map((k) => k.transform),
      duration: a.effect!.getTiming().duration,
    })),
  );
  expect(
    enter.some((a) => a.duration === 480 && a.frames[0] === "translateX(110%)"),
  ).toBe(true);
  await expect(orbit).toHaveAttribute("data-animating", "false");
  await page
    .getByRole("button", { name: "Fotografia anterioară", exact: true })
    .click();
  await expect(orbit).toHaveAttribute("data-view", "quarter");
  const reverse = await page
    .locator("[data-frame=quarter]")
    .evaluate((el) =>
      el
        .getAnimations()
        .map((a) =>
          (a.effect as KeyframeEffect).getKeyframes().map((k) => k.transform),
        ),
    );
  expect(reverse.some((f) => f[0] === "translateX(-110%)")).toBe(true);
  for (let i = 0; i < 3; i++)
    await page
      .getByRole("button", { name: "Fotografia următoare", exact: true })
      .click();
  await expect(orbit).toHaveAttribute("data-view", "right");
  await expect(orbit).toHaveAttribute("data-animating", "false");
  await expect(page.locator("[data-sliding=true]")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page
    .getByRole("button", { name: "Fotografia următoare", exact: true })
    .click();
  await expect(orbit).toHaveAttribute("data-view", "rear");
  await expect(orbit).toHaveAttribute("data-animating", "false");
  expect(
    await page
      .locator("[data-frame=rear]")
      .evaluate((el) => el.getAnimations().length),
  ).toBe(0);
});

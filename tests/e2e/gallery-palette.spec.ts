import { test, expect } from "@playwright/test";
import { photoGeometry } from "../../src/studio/photo-geometry";
test("large primary photo, smooth gallery and compact persistent paint palette", async ({
  page,
}, info) => {
  await page.goto("./");
  const orbit = page.locator(".photo-orbit");
  await expect(orbit).toHaveAttribute("data-view", "quarter");
  const image = page.locator(".gallery-frame[data-active=true] img");
  await expect(image).toHaveJSProperty(
    "naturalWidth",
    photoGeometry.quarter.width,
  );
  expect(photoGeometry.quarter.width).toBeGreaterThan(1600);
  const frame = page.locator(".gallery-frame[data-frame=quarter]");
  const duration = await frame.evaluate(
    (el) => getComputedStyle(el).transitionDuration,
  );
  expect(duration).toContain("0.32s");
  await page.locator(".gallery-palette > summary").click();
  await page.getByLabel("Alege culoarea caroseriei").fill("#C72B36");
  await expect(orbit).toHaveAttribute("data-paint", "#C72B36");
  await expect(frame.locator("canvas")).toBeVisible();
  const samples = await frame
    .locator("canvas")
    .evaluate((canvas: HTMLCanvasElement) => {
      const c = canvas.getContext("2d")!;
      const g = { x: 48, y: 18 };
      const pixel = (x: number, y: number) =>
        Array.from(c.getImageData(x - g.x, y - g.y, 1, 1).data);
      return {
        body: pixel(1160, 385),
        plate: pixel(1490, 630),
        glass: pixel(900, 200),
        wheel: pixel(855, 690),
        tireEdge: pixel(1020, 760),
      };
    });
  expect(samples.body[0]).toBeGreaterThan(samples.body[1]);
  expect(samples.plate).toEqual([105, 105, 105, 255]);
  const original = await page
    .locator(".gallery-frame[data-frame=quarter] img")
    .evaluate((img: HTMLImageElement) => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const c = canvas.getContext("2d")!;
      c.drawImage(img, 0, 0);
      const pixel = (x: number, y: number) =>
        Array.from(c.getImageData(x - 48, y - 18, 1, 1).data);
      return {
        glass: pixel(900, 200),
        wheel: pixel(855, 690),
        tireEdge: pixel(1020, 760),
      };
    });
  expect(samples.glass).toEqual(original.glass);
  expect(samples.wheel).toEqual(original.wheel);
  expect(samples.tireEdge).toEqual(original.tireEdge);

  await page.locator(".care-gallery").screenshot({
    path: info.outputPath("large-photo-red.png"),
    style: "#toast {visibility:hidden!important}",
  });
  const before = await page.locator(".gallery-swatches").innerHTML();
  await page
    .getByRole("button", { name: "Generează paletă", exact: true })
    .click();
  await expect
    .poll(() => page.locator(".gallery-swatches").innerHTML())
    .not.toBe(before);
  await expect(page.locator(".gallery-swatches button")).toHaveCount(6);
  await expect(page.locator(".palette-status")).toContainText("salvată local");
  await page.reload();
  await expect(orbit).toHaveAttribute("data-paint", "#C72B36");
  await page.locator(".gallery-palette > summary").click();
  await expect(page.getByLabel("Alege culoarea caroseriei")).toHaveValue(
    "#c72b36",
  );
  await page.getByRole("button", { name: "Original", exact: true }).click();
  await expect(orbit).toHaveAttribute("data-paint", "#111318");
  await expect(
    page.locator(".gallery-frame[data-active=true] img"),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".gallery-palette")).not.toHaveAttribute(
    "open",
    "",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await frame.evaluate((el) => getComputedStyle(el).transitionDuration),
  ).toBe("0s");
});

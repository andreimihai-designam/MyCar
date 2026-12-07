import { photoGeometry } from "../../src/studio/photo-geometry";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("real photo gallery uses thumbnails, keyboard and buttons, with private plates and offline caching", async ({
  page,
  context,
}, info) => {
  const external: string[] = [];
  page.on("request", (r) => {
    if (
      r.url().startsWith("http") &&
      !r.url().startsWith("http://127.0.0.1:4173/")
    )
      external.push(r.url());
  });
  await page.goto("./");
  const orbit = page.locator(".photo-orbit");
  await expect(orbit).toHaveAttribute("data-view", "quarter");
  await expect(
    page.locator(".gallery-frame[data-active=true] img"),
  ).toHaveCount(1);
  await expect(
    page.locator(".gallery-frame[data-active=true] img"),
  ).toHaveJSProperty("complete", true);
  expect(await page.locator(".car-studio").count()).toBe(0);
  await expect(page.locator(".color-simulator")).toHaveCount(0);
  await page.getByRole("button", { name: "Față", exact: true }).click();
  await expect(orbit).toHaveAttribute("data-view", "front");
  await page.getByRole("button", { name: "Fotografia următoare" }).click();
  await expect(orbit).toHaveAttribute("data-view", "right");
  await orbit.focus();
  await page.keyboard.press("ArrowRight");
  await expect(orbit).toHaveAttribute("data-view", "rear");
  await page.keyboard.press("ArrowRight");
  await expect(orbit).toHaveAttribute("data-view", "quarter");
  await page.keyboard.press("ArrowRight");
  await expect(orbit).toHaveAttribute("data-view", "left");
  for (const name of ["quarter", "front", "rear"] as const) {
    const pixels = await page.evaluate(
      async ({ name, g }) => {
        const img = new Image();
        img.src = `/MyCar/car-views/${name}.png`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const x = name === "quarter" ? 1490 : 600,
          y = name === "quarter" ? 630 : 370;
        return Array.from(
          ctx.getImageData(
            (x - g.offsetX) * g.scale,
            (y - g.offsetY) * g.scale,
            20,
            10,
          ).data,
        );
      },
      { name, g: photoGeometry[name] },
    );
    for (let i = 0; i < pixels.length; i += 4) {
      expect(pixels[i + 3]).toBe(255);
      expect(Math.abs(pixels[i] - 105)).toBeLessThan(3);
      expect(Math.abs(pixels[i + 1] - 105)).toBeLessThan(3);
      expect(Math.abs(pixels[i + 2] - 105)).toBeLessThan(3);
    }
  }
  await page
    .getByRole("button", { name: "Lateral stânga", exact: true })
    .click();
  const audit = await new AxeBuilder({ page }).analyze();
  expect(
    audit.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact || ""),
    ),
  ).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(external).toEqual([]);
  await page.locator(".care-dashboard").screenshot({
    path: info.outputPath("photo-dashboard.png"),
    style: "#toast { visibility: hidden !important; }",
  });
  await page
    .getByRole("button", { name: "Notificări (0)", exact: true })
    .click();
  await expect(page.locator("#notifications-panel")).toBeVisible();
  await page
    .getByRole("button", { name: "Notificări (0)", exact: true })
    .click();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Spate", exact: true }).click();
  await expect(orbit).toHaveAttribute("data-view", "rear");
  await expect(
    page.locator(".gallery-frame[data-active=true] img"),
  ).toHaveJSProperty("naturalWidth", photoGeometry.rear.width);
  await context.setOffline(false);
});

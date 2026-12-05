import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("real photos cycle with swipe, keyboard and buttons, with private plates and offline caching", async ({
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
  await expect(orbit).toHaveAttribute("data-view", "left");
  await expect(page.locator(".photo-orbit img:visible")).toHaveCount(1);
  await expect(page.locator(".photo-orbit img:visible")).toHaveJSProperty(
    "complete",
    true,
  );
  expect(await page.locator(".car-studio").count()).toBe(0);
  await expect(page.locator(".color-simulator")).toHaveCount(0);
  const box = (await orbit.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5, {
    steps: 10,
  });
  await page.mouse.up();
  await expect(orbit).toHaveAttribute("data-view", "front");
  await page.getByRole("button", { name: "Unghiul următor" }).click();
  await expect(orbit).toHaveAttribute("data-view", "right");
  await orbit.focus();
  await page.keyboard.press("ArrowRight");
  await expect(orbit).toHaveAttribute("data-view", "rear");
  await page.keyboard.press("ArrowRight");
  await expect(orbit).toHaveAttribute("data-view", "left");
  const touch = await context.newCDPSession(page);
  const touchY = box.y + box.height * 0.5;
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + box.width * 0.7, y: touchY }],
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: box.x + box.width * 0.3, y: touchY + 3 }],
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await touch.detach();
  await expect(orbit).toHaveAttribute("data-view", "front");
  for (const name of ["front", "rear"]) {
    const pixels = await page.evaluate(async (name) => {
      const img = new Image();
      img.src = `/MyCar/car-views/${name}.png`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = 1200;
      c.height = 600;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      return Array.from(ctx.getImageData(590, 363, 20, 10).data);
    }, name);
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
  await page.locator(".photo-dashboard").screenshot({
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
  await expect(page.locator(".photo-orbit img:visible")).toHaveJSProperty(
    "naturalWidth",
    1200,
  );
  await context.setOffline(false);
});

import { test, expect } from "@playwright/test";
test("paint changes body pixels only in all four real photo angles", async ({
  page,
}, info) => {
  await page.goto("./");
  await page.locator(".color-simulator > summary").click();
  const stage = page.locator("#car-stage");
  await expect(stage).toHaveAttribute("data-state", "ready");
  await page.getByRole("button", { name: "Roșu", exact: true }).click();
  await expect(stage).toHaveAttribute("data-paint", "#C72B36");
  for (const angle of ["left", "front", "right", "rear"]) {
    await expect(stage).toHaveAttribute("data-angle", angle);
    const samples = await page.evaluate(async (angle) => {
      const canvas =
        document.querySelector<HTMLCanvasElement>("#car-stage canvas")!;
      const ctx = canvas.getContext("2d")!;
      const source = new Image();
      source.src = `/MyCar/car-views/${angle}.png`;
      await source.decode();
      const reference = document.createElement("canvas");
      reference.width = 1200;
      reference.height = 600;
      const rc = reference.getContext("2d")!;
      rc.drawImage(source, 0, 0);
      const checks: Record<string, { body: number[]; protected: number[][] }> =
        {
          left: {
            body: [600, 310],
            protected: [
              [550, 190],
              [648, 190],
              [300, 395],
              [175, 290],
              [1044, 273],
            ],
          },
          front: {
            body: [600, 270],
            protected: [
              [600, 190],
              [400, 455],
              [425, 308],
              [600, 370],
            ],
          },
          right: {
            body: [600, 310],
            protected: [
              [600, 190],
              [910, 395],
              [1025, 300],
              [155, 265],
            ],
          },
          rear: {
            body: [600, 333],
            protected: [
              [600, 190],
              [410, 455],
              [440, 275],
              [600, 370],
            ],
          },
        };
      const pixel = (context: CanvasRenderingContext2D, p: number[]) =>
        Array.from(context.getImageData(p[0], p[1], 1, 1).data);
      return {
        body: {
          before: pixel(rc, checks[angle].body),
          after: pixel(ctx, checks[angle].body),
        },
        protected: checks[angle].protected.map((p) => ({
          before: pixel(rc, p),
          after: pixel(ctx, p),
        })),
      };
    }, angle);
    expect(samples.body.after).not.toEqual(samples.body.before);
    expect(samples.body.after[0]).toBeGreaterThan(samples.body.after[1]);
    for (const p of samples.protected) expect(p.after).toEqual(p.before);
    await stage.screenshot({ path: info.outputPath(`paint-red-${angle}.png`) });
    await page
      .locator(".car-studio")
      .getByRole("button", { name: "Unghiul următor", exact: true })
      .click();
  }
  await page.getByRole("button", { name: "Alb", exact: true }).click();
  await expect(stage).toHaveAttribute("data-paint", "#E6E7E8");
  await page
    .locator(".car-studio")
    .screenshot({ path: info.outputPath("paint-white.png") });
  await page.getByRole("button", { name: "Revino la negru" }).click();
  await expect(stage).toHaveAttribute("data-paint", "#111318");
});

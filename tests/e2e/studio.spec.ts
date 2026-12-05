import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("photo paint studio changes angles, recolors and preserves selection offline", async ({
  page,
  context,
}, testInfo) => {
  const external: string[] = [];
  page.on("request", (req) => {
    if (
      req.url().startsWith("http") &&
      !req.url().startsWith("http://127.0.0.1:4173/")
    )
      external.push(req.url());
  });
  await page.goto("./");
  await page.locator(".color-simulator > summary").click();
  await expect(page.locator("#car-stage")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 20000 },
  );
  await expect(
    page.getByRole("heading", {
      name: "Golf VI · Culoare pe fotografii reale",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Alb", exact: true }).click();
  await expect(page.locator("#car-stage")).toHaveAttribute(
    "data-paint",
    "#E6E7E8",
  );
  const before = await page.locator("#car-stage").screenshot();
  await page
    .locator(".car-studio")
    .getByRole("button", { name: "Unghiul următor", exact: true })
    .click();
  await expect
    .poll(
      async () =>
        Buffer.compare(
          before,
          await page.locator("#car-stage").screenshot(),
        ) !== 0,
    )
    .toBe(true);
  await page.getByRole("button", { name: "Roșu", exact: true }).click();
  await expect(page.locator("#car-stage")).toHaveAttribute(
    "data-paint",
    "#C72B36",
  );
  await page.locator("#paint-finish").selectOption("matte");
  await expect(page.locator("#car-stage")).toHaveAttribute(
    "data-finish",
    "matte",
  );
  await expect(page.locator(".paint-status")).toContainText("salvată local");
  await page.reload();
  await page.locator(".color-simulator > summary").click();
  await expect(page.locator("#car-stage")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 20000 },
  );
  await expect(page.locator("#paint-hex")).toHaveValue("#C72B36");
  await expect(page.locator("#paint-finish")).toHaveValue("matte");
  await page.locator(".color-wheel").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#paint-hex")).not.toHaveValue("#C72B36");
  await page.getByRole("button", { name: "Revino la negru" }).click();
  await expect(page.locator("#paint-hex")).toHaveValue("#111318");
  await page
    .locator(".car-studio")
    .screenshot({ path: testInfo.outputPath("studio-visual.png") });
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
  await page
    .locator(".car-studio")
    .screenshot({ path: testInfo.outputPath("studio-3d.png") });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.locator(".color-simulator > summary").click();
  await expect(page.locator("#car-stage")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 20000 },
  );
  await context.setOffline(true);
  await page.reload();
  await page.locator(".color-simulator > summary").click();
  await expect(page.locator("#car-stage")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 20000 },
  );
  await context.setOffline(false);
});
test("photo painting works without WebGL and does not block vehicle entry", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof getContext>
    ) {
      if (String(args[0]).includes("webgl")) return null;
      return getContext.apply(this, args);
    } as typeof getContext;
  });
  await page.goto("./");
  await page.locator(".color-simulator > summary").click();
  await expect(page.locator("#car-stage")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 20000 },
  );
  await page.getByRole("button", { name: "Albastru", exact: true }).click();
  await expect(page.locator("#car-stage")).toHaveAttribute(
    "data-paint",
    "#245B98",
  );
  await page
    .getByRole("button", { name: "Adaugă vehicul", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Anulează", exact: true }).click();
});

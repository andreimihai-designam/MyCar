import { test, expect } from "@playwright/test";
test("dedicated studio uses all real views, finishes and independent saved paint", async ({
  page,
}, info) => {
  await page.goto("./#color_studio");
  const stage = page.locator("#car-stage");
  await expect(stage).toHaveAttribute("data-state", "ready");
  await expect(stage).toHaveAttribute("data-angle", "quarter");
  await page.locator("#paint-native").fill("#C72B36");
  await expect(stage).toHaveAttribute("data-paint", "#C72B36");
  await page.locator("#paint-finish").selectOption("metallic");
  await expect(stage).toHaveAttribute("data-finish", "metallic");
  for (const angle of ["left", "front", "right", "rear", "quarter"]) {
    await page
      .getByRole("button", { name: "Unghiul următor", exact: true })
      .click();
    await expect(stage).toHaveAttribute("data-angle", angle);
  }
  await expect(page.locator(".paint-status")).toContainText("salvată local");
  await page.reload();
  await expect(stage).toHaveAttribute("data-state", "ready");
  await expect(stage).toHaveAttribute("data-paint", "#C72B36");
  await expect(stage).toHaveAttribute("data-finish", "metallic");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page
    .locator(".car-studio")
    .screenshot({ path: info.outputPath("color-studio.png") });
  await page
    .getByRole("button", { name: "Culoarea originală", exact: true })
    .click();
  await expect(stage).toHaveAttribute("data-paint", "#111318");
  await page.goto("./#home");
  await expect(page.locator(".photo-orbit")).toHaveAttribute(
    "data-paint",
    "#111318",
  );
});

import { test, expect } from "@playwright/test";
test("navy dashboard uses real service data and searches service history", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator(".care-history")).toContainText(
    "Nicio intervenție înregistrată",
  );
  await expect(page.locator(".care-mini-stats")).toContainText("0");
  await expect(page.locator(".care-dashboard")).not.toContainText("360");
  await page
    .getByRole("button", { name: "Adaugă vehicul", exact: true })
    .click();
  await page.getByLabel("Marcă", { exact: true }).fill("Volkswagen");
  await page.getByLabel("Model", { exact: true }).fill("Golf VI");
  await page.getByRole("button", { name: "Salvează", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Adaugă service", exact: true })
    .click();
  await page.locator("dialog [name=date]").fill("2026-12-01");
  await page.locator("dialog [name=odometer]").fill("123000");
  await page.locator("dialog [name=description]").fill("Schimb ulei verificat");
  await page.locator("dialog [name=workshop]").fill("Atelier test");
  await page.locator("dialog [name=partsCost]").fill("250");
  await page.getByRole("button", { name: "Salvează", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".care-table tbody tr")).toHaveCount(1);
  await expect(page.locator(".care-table")).toContainText(
    "Schimb ulei verificat",
  );
  await expect(page.locator(".care-table")).toContainText("Atelier test");
  await expect(page.locator(".care-reading-row")).toContainText("123.000");
  await page
    .getByRole("searchbox", { name: "Caută în istoricul de service" })
    .fill("ulei verificat");
  await page.getByRole("button", { name: "Caută în service" }).click();
  await expect(
    page.getByRole("heading", { name: "Service", exact: true, level: 1 }),
  ).toBeVisible();
  await expect(page.locator("#search")).toHaveValue("ulei verificat");
  await expect(page.locator(".record")).toContainText("Schimb ulei verificat");
});

import { test, expect, type Page } from "@playwright/test";
const open = async (page: Page, hash = "home") => {
  await page.goto("./#" + hash);
  const titles: Record<string, string> = {
    home: "Acasă",
    vehicles: "Garaj",
    expenses: "Costuri",
    maintenance_tasks: "Întreținere",
    service_records: "Service",
    fluid_checks: "Lichide",
    documents: "Acte",
    tire_sets: "Anvelope",
    tire_checks: "Inspecții roți",
    settings: "Setări și backup",
    fuel_logs: "Alimentări",
    odometer_logs: "Kilometraj",
    jarvis: "JARVIS",
  };
  await expect(
    page.getByRole("heading", { name: titles[hash], level: 1, exact: true }),
  ).toBeVisible();
};
async function addVehicle(page: Page, brand = "Test", model = "Auto") {
  await page
    .getByRole("button", { name: "Adaugă vehicul", exact: true })
    .click();
  await page.getByLabel("Marcă", { exact: true }).fill(brand);
  await page.getByLabel("Model", { exact: true }).fill(model);
  await page.getByRole("button", { name: "Salvează", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
async function add(
  page: Page,
  kind: string,
  fields: Record<string, string>,
  selects: Record<string, string> = {},
) {
  await open(page, kind);
  await page.locator('[data-action="add"][data-kind="' + kind + '"]').click();
  for (const [name, value] of Object.entries(fields))
    await page.locator('dialog [name="' + name + '"]').fill(value);
  for (const [name, value] of Object.entries(selects))
    await page.locator('dialog [name="' + name + '"]').selectOption(value);
  await page.getByRole("button", { name: "Salvează", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
test("garage CRUD persists, escapes HTML and isolates vehicles", async ({
  page,
}) => {
  await open(page);
  await expect(
    page.getByRole("heading", { name: "Garajul tău începe aici" }),
  ).toBeVisible();
  await addVehicle(page, "<img src=x onerror=alert(1)>", "Golf");
  await page.reload();
  await expect(page.locator("main h2").first()).toContainText(
    "<img src=x onerror=alert(1)>",
  );
  expect(await page.locator("img[src=x]").count()).toBe(0);
  await add(page, "expenses", {
    date: "2026-01-01",
    category: "Parcare",
    description: "Parcare test",
    amount: "25.50",
  });
  await open(page, "vehicles");
  await addVehicle(page, "Other", "Car");
  await open(page, "expenses");
  await expect(
    page.getByText("Nicio înregistrare", { exact: true }),
  ).toBeVisible();
  await open(page, "vehicles");
  const card = page.locator(".record").filter({ hasText: "Other" });
  await card.getByRole("button", { name: "Editează", exact: true }).click();
  await page.locator("dialog [name=model]").fill("Updated");
  await page.getByRole("button", { name: "Salvează", exact: true }).click();
  await expect(
    page.locator(".record").filter({ hasText: "Updated" }),
  ).toHaveCount(1);
  page.once("dialog", (d) => d.accept());
  await page
    .locator(".record")
    .filter({ hasText: "Updated" })
    .getByRole("button", { name: "Șterge", exact: true })
    .click();
  await expect(page.locator(".record")).toHaveCount(1);
});
test("fuel automatically creates and edits one linked expense", async ({
  page,
}) => {
  await open(page);
  await addVehicle(page);
  await add(
    page,
    "fuel_logs",
    { date: "2026-01-01", odometer: "1000", liters: "10", price: "7.50" },
    { full: "Da" },
  );
  await page.locator(".record [data-action=edit]").click();
  await page.locator("dialog [name=liters]").fill("20");
  await page.getByRole("button", { name: "Salvează", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await open(page, "expenses");
  await expect(page.locator(".record")).toHaveCount(1);
  await expect(page.locator(".record")).toContainText("150.00");
  await expect(page.locator(".record")).toContainText(
    "Cheltuială legată automat",
  );
});
test("maintenance, service, fluids, documents and tires save real records", async ({
  page,
}) => {
  await open(page);
  await addVehicle(page);
  await add(
    page,
    "maintenance_tasks",
    {
      lastDate: "2026-01-01",
      lastOdometer: "1000",
      intervalKm: "10000",
      intervalMonths: "12",
    },
    { name: "Ulei motor" },
  );
  await add(page, "service_records", {
    date: "2026-02-01",
    odometer: "2000",
    description: "Revizie",
    partsCost: "100",
    laborCost: "50",
  });
  await add(
    page,
    "fluid_checks",
    { date: "2026-02-01", fluid: "Ulei motor" },
    { status: "Sub minim" },
  );
  await add(
    page,
    "documents",
    { issueDate: "2026-01-01", expiry: "2026-12-31", number: "TEST" },
    { name: "RCA" },
  );
  await expect(page.locator(".record")).toContainText("zile până la expirare");
  await add(
    page,
    "tire_sets",
    {
      name: "Iarnă test",
      size: "205/55 R16",
      frontTarget: "2.2",
      rearTarget: "2.2",
    },
    { season: "Iarnă", installed: "Da" },
  );
  await open(page, "tire_checks");
  await page.locator("[data-action=add]").click();
  await page.locator("dialog [name=date]").fill("2026-02-01");
  await page
    .locator("dialog [name=setId]")
    .selectOption({ label: "Iarnă test" });
  await page.locator("dialog [name=FLPressure]").fill("2.1");
  await page.getByRole("button", { name: "Salvează", exact: true }).click();
  await expect(page.locator(".wheel")).toHaveCount(4);
  await open(page, "jarvis");
  await expect(
    page.getByRole("heading", { name: /Raport lunar/, level: 2 }),
  ).toBeVisible();
});
test("backup downloads and restores in a new browser profile", async ({
  page,
  context,
  browser,
}) => {
  await open(page);
  await addVehicle(page);
  await add(page, "expenses", {
    date: "2026-01-01",
    category: "Test",
    description: "Backup test",
    amount: "10",
  });
  await open(page, "settings");
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descarcă backup complet" }).click();
  const file = await (await event).path();
  expect(file).toBeTruthy();
  const fresh = await browser.newContext({
    baseURL: "http://127.0.0.1:4173/MyCar/",
    viewport: context.pages()[0].viewportSize()!,
  });
  const restored = await fresh.newPage();
  await open(restored, "settings");
  restored.on("dialog", async (dialog) => {
    if (dialog.message().startsWith("Backup valid")) await dialog.accept();
    else await dialog.dismiss();
  });
  await restored.locator("#restore-file").setInputFiles(file!);
  await restored.getByRole("button", { name: "Combină", exact: true }).click();
  await expect(restored.locator("#toast")).toContainText(
    "Restaurare finalizată",
  );
  await open(restored, "expenses");
  await expect(restored.locator(".record")).toContainText("Backup test");
  await fresh.close();
});
test("PWA works offline after initial activation and does not overflow", async ({
  page,
  context,
}) => {
  await open(page);
  await addVehicle(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect(page.locator("h1")).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("main h2").first()).toContainText("Test Auto");
  await expect(page.locator("main")).toContainText("Mod offline");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await context.setOffline(false);
});

test("private attachment survives backup and accessible forms have no serious violations", async ({
  page,
  browser,
}) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  await open(page);
  await addVehicle(page);
  await open(page, "documents");
  await page.locator("[data-action=add]").click();
  await page.locator("dialog [name=name]").selectOption("RCA");
  await page.locator("dialog [name=files]").setInputFiles({
    name: "test.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4\n%%EOF"),
  });
  const audit = await new AxeBuilder({ page }).analyze();
  expect(
    audit.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact || ""),
    ),
  ).toEqual([]);
  await page.getByRole("button", { name: "Salvează", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "test.pdf", exact: true }),
  ).toBeVisible();
  await open(page, "settings");
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descarcă backup complet" }).click();
  const stream = await (await event).createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const backup = JSON.parse(Buffer.concat(chunks).toString());
  expect(backup.attachments).toHaveLength(1);
  expect(backup.attachments[0].name).toBe("test.pdf");
  expect(backup.attachments[0].data).toContain("data:application/pdf;base64,");
  const fresh = await browser.newContext({
    baseURL: "http://127.0.0.1:4173/MyCar/",
  });
  const restored = await fresh.newPage();
  await open(restored, "settings");
  await restored
    .locator("#restore-file")
    .setInputFiles((await (await event).path())!);
  await restored.getByRole("button", { name: "Combină", exact: true }).click();
  await expect(restored.locator("#toast")).toContainText(
    "Restaurare finalizată",
  );
  await open(restored, "documents");
  await expect(
    restored.getByRole("button", { name: "test.pdf", exact: true }),
  ).toBeVisible();
  await fresh.close();
});

test("invalid odometer is explained and never creates an expense", async ({
  page,
}) => {
  await open(page);
  await addVehicle(page);
  await add(page, "odometer_logs", { date: "2026-01-01", odometer: "1000" });
  await open(page, "fuel_logs");
  await page.locator("[data-action=add]").click();
  await page.locator("dialog [name=date]").fill("2026-01-02");
  await page.locator("dialog [name=odometer]").fill("900");
  await page.locator("dialog [name=liters]").fill("10");
  await page.locator("dialog [name=price]").fill("7");
  await page.getByRole("button", { name: "Salvează", exact: true }).click();
  await expect(page.locator("#form-error")).toContainText(
    "contrazice istoricul",
  );
  await page.getByRole("button", { name: "Anulează", exact: true }).click();
  await open(page, "expenses");
  await expect(page.locator(".record")).toHaveCount(0);
});

import { beforeEach, describe, it, expect } from "vitest";
import {
  db,
  save,
  remove,
  snapshot,
  parseBackup,
  restore,
  exportCSV,
} from "../src/data";
beforeEach(async () => {
  await db.open();
  for (const table of db.tables) await table.clear();
});
const vehicle = () => save("vehicles", { brand: "Test", model: "Auto" }, "");
describe("transactional persistence", () => {
  it("creates exactly one linked expense and synchronizes edits", async () => {
    const v = await vehicle();
    const log = await save(
      "fuel_logs",
      {
        date: "2026-01-01",
        odometer: "1000",
        liters: "10",
        price: "7",
        full: "Da",
      },
      v.id,
    );
    expect(await db.records("expenses").count()).toBe(1);
    await save("fuel_logs", { ...log.data, liters: "20" }, v.id, log);
    expect((await db.records("expenses").toArray())[0].data.amount).toBe(
      "140.00",
    );
    expect(await db.records("expenses").count()).toBe(1);
  });
  it("rejects stale edits and rolls back an invalid odometer", async () => {
    const v = await vehicle();
    const first = await save(
      "odometer_logs",
      { date: "2026-01-01", odometer: "1000" },
      v.id,
    );
    await save(
      "odometer_logs",
      { ...first.data, odometer: "1100" },
      v.id,
      first,
    );
    await expect(
      save("odometer_logs", { ...first.data, odometer: "1200" }, v.id, first),
    ).rejects.toThrow("altă filă");
    await expect(
      save(
        "fuel_logs",
        {
          date: "2026-01-02",
          odometer: "900",
          liters: "10",
          price: "7",
          full: "Da",
        },
        v.id,
      ),
    ).rejects.toThrow();
    expect(await db.records("fuel_logs").count()).toBe(0);
    expect(await db.records("expenses").count()).toBe(0);
  });
  it("cascades only the selected vehicle", async () => {
    const a = await vehicle();
    const b = await save("vehicles", { brand: "Other", model: "Auto" }, "");
    await save(
      "expenses",
      { date: "2026-01-01", category: "Test", description: "A", amount: "10" },
      a.id,
    );
    await save(
      "expenses",
      { date: "2026-01-01", category: "Test", description: "B", amount: "20" },
      b.id,
    );
    await remove("vehicles", a);
    expect(await db.records("expenses").count()).toBe(1);
    expect((await db.records("expenses").toArray())[0].vehicleId).toBe(b.id);
  });
  it("round trips a backup, detects duplicates and atomically rejects conflicts", async () => {
    const v = await vehicle();
    await save(
      "expenses",
      { date: "2026-01-01", category: "Test", description: "A", amount: "10" },
      v.id,
    );
    const backup = parseBackup(JSON.stringify(await snapshot()));
    await restore(backup, false);
    expect(await db.records("expenses").count()).toBe(1);
    await save("vehicles", { ...v.data, model: "Changed" }, "", v);
    await expect(restore(backup, false)).rejects.toThrow("Conflict");
    expect((await db.records("vehicles").get(v.id))!.data.model).toBe(
      "Changed",
    );
    await restore(backup, true);
    expect((await db.records("vehicles").get(v.id))!.data.model).toBe("Auto");
  });
  it("rejects orphaned and malicious backup records", async () => {
    const v = await vehicle();
    await save(
      "expenses",
      { date: "2026-01-01", category: "Test", description: "A", amount: "10" },
      v.id,
    );
    const b = await snapshot();
    b.records.expenses[0].vehicleId = crypto.randomUUID();
    expect(() => parseBackup(JSON.stringify(b))).toThrow("fără vehicul");
  });
  it("neutralizes CSV formula injection", async () => {
    const v = await vehicle();
    const x = await save(
      "expenses",
      {
        date: "2026-01-01",
        category: "Test",
        description: "=1+1",
        amount: "10",
      },
      v.id,
    );
    expect(exportCSV([x])).toContain('"\'=1+1"');
  });
});
it("recalculates the maintenance reference when linked service is edited and removed", async () => {
  const v = await vehicle();
  const original = await save(
    "maintenance_tasks",
    {
      name: "Ulei motor",
      lastDate: "2026-01-01",
      lastOdometer: "1000",
      intervalKm: "10000",
    },
    v.id,
  );
  const task = (await db.records("maintenance_tasks").get(original.id))!;
  const service = await save(
    "service_records",
    {
      date: "2026-02-01",
      odometer: "2000",
      description: "Revizie",
      taskId: task.id,
    },
    v.id,
    undefined,
    [],
    true,
  );
  expect(
    (await db.records("maintenance_tasks").get(task.id))!.data.lastOdometer,
  ).toBe("2000");
  await remove("service_records", service);
  expect(
    (await db.records("maintenance_tasks").get(task.id))!.data.lastOdometer,
  ).toBe("1000");
});

it("rejects forged attachment contents before any record is written", async () => {
  const v = await vehicle();
  const fake = new File(["not a PDF"], "fake.pdf", { type: "application/pdf" });
  await expect(
    save("documents", { name: "RCA" }, v.id, undefined, [fake]),
  ).rejects.toThrow("Conținutul");
  expect(await db.records("documents").count()).toBe(0);
  expect(await db.attachments.count()).toBe(0);
});
it("requires explicit service confirmation and rolls back linked writes", async () => {
  const v = await vehicle();
  const t = await save(
    "maintenance_tasks",
    {
      name: "Ulei motor",
      lastDate: "2026-01-01",
      lastOdometer: "1000",
      intervalKm: "10000",
    },
    v.id,
  );
  await expect(
    save(
      "service_records",
      {
        date: "2026-02-01",
        odometer: "2000",
        description: "Revizie",
        partsCost: "100",
        taskId: t.id,
      },
      v.id,
    ),
  ).rejects.toThrow("Confirmă");
  expect(await db.records("service_records").count()).toBe(0);
  expect(await db.records("expenses").count()).toBe(0);
});

it("validates a full multi-module backup with service and seasonal history", async () => {
  const v = await vehicle();
  const t = await save(
    "maintenance_tasks",
    {
      name: "Ulei motor",
      lastDate: "2026-01-01",
      lastOdometer: "1000",
      intervalKm: "10000",
    },
    v.id,
  );
  await save(
    "service_records",
    {
      date: "2026-02-01",
      odometer: "2000",
      description: "Revizie",
      partsCost: "100",
      taskId: t.id,
    },
    v.id,
    undefined,
    [],
    true,
  );
  await save(
    "fuel_logs",
    {
      date: "2026-01-01",
      odometer: "1000",
      liters: "10",
      price: "7.50",
      full: "Da",
    },
    v.id,
  );
  await save(
    "documents",
    { name: "RCA", issueDate: "2026-01-01", cost: "100" },
    v.id,
  );
  const winter = await save(
    "tire_sets",
    {
      name: "Iarnă",
      season: "Iarnă",
      installed: "Da",
      installDate: "2026-01-01",
    },
    v.id,
  );
  await save(
    "tire_checks",
    { date: "2026-01-02", setId: winter.id, FLPressure: "2.2" },
    v.id,
  );
  await save(
    "tire_sets",
    {
      name: "Vară",
      season: "Vară",
      installed: "Da",
      installDate: "2026-02-01",
    },
    v.id,
  );
  const backup = parseBackup(JSON.stringify(await snapshot()));
  expect(backup.records.tire_events).toHaveLength(3);
  await restore(backup, true);
  expect(await db.records("expenses").count()).toBe(3);
  expect(await db.records("tire_checks").count()).toBe(1);
});

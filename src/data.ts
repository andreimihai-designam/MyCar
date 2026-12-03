import Dexie, { type Table } from "dexie";
import { z } from "zod";
import {
  definitions,
  today,
  entitySchema,
  validateData,
  recordCost,
  type Entity,
} from "./schema";
export const kinds = Object.keys(definitions);
export type Attachment = {
  id: string;
  vehicleId: string;
  recordId: string;
  kind: string;
  name: string;
  mime: string;
  data: string;
  createdAt: string;
};
export type Audit = {
  id: string;
  at: string;
  action: string;
  kind: string;
  recordId: string;
};
export type Setting = { key: string; value: string };
export class AutoDB extends Dexie {
  attachments!: Table<Attachment, string>;
  settings!: Table<Setting, string>;
  audit_logs!: Table<Audit, string>;
  constructor(name = "jarvis-auto") {
    super(name);
    this.version(1).stores({
      ...Object.fromEntries(
        kinds.map((kind) => [kind, "id,vehicleId,source,updatedAt"]),
      ),
      attachments: "id,vehicleId,recordId",
      settings: "key",
      audit_logs: "id,at",
    });
  }
  records(kind: string) {
    if (!kinds.includes(kind)) throw Error("Colecție invalidă.");
    return this.table<Entity, string>(kind);
  }
}
export const db = new AutoDB();
const id = () => crypto.randomUUID();
const audit = (action: string, kind: string, recordId: string): Audit => ({
  id: id(),
  at: new Date().toISOString(),
  action,
  kind,
  recordId,
});
export async function save(
  kind: string,
  data: Record<string, string>,
  vehicleId: string,
  existing?: Entity,
  files: File[] = [],
  confirmedService = false,
) {
  const clean = validateData(kind, data);
  const now = new Date().toISOString();
  const row: Entity = {
    id: existing?.id ?? id(),
    vehicleId: kind === "vehicles" ? "" : vehicleId,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    revision: (existing?.revision ?? 0) + 1,
    data: clean,
    ...(existing?.archived ? { archived: true } : {}),
  };
  if (kind === "maintenance_tasks")
    row.baseline =
      existing?.baseline &&
      clean.lastDate === existing.data.lastDate &&
      clean.lastOdometer === existing.data.lastOdometer
        ? existing.baseline
        : { lastDate: clean.lastDate, lastOdometer: clean.lastOdometer };
  if (
    files.length > 10 ||
    files.reduce((sum, file) => sum + file.size, 0) > 20 * 1024 * 1024
  )
    throw Error("Adaugă maxim 10 fișiere și 20 MB într-o singură salvare.");
  const prepared = await Promise.all(
    files
      .filter((x) => x.size)
      .map((file) =>
        readAttachment(
          file,
          kind,
          kind === "vehicles" ? row.id : vehicleId,
          row.id,
        ),
      ),
  );
  await db.transaction("rw", db.tables, async () => {
    if (existing) {
      const latest = await db.records(kind).get(existing.id);
      if (!latest || latest.revision !== existing.revision)
        throw Error(
          "Datele au fost modificate în altă filă. Reîncarcă înainte de editare.",
        );
      if (kind !== "vehicles" && latest.vehicleId !== vehicleId)
        throw Error("Înregistrarea aparține altui vehicul. Reîncarcă pagina.");
      if (latest.source)
        throw Error("Editează înregistrarea sursă pentru această cheltuială.");
    }
    if (kind !== "vehicles" && !(await db.records("vehicles").get(vehicleId)))
      throw Error("Selectează un vehicul valid.");
    if (["odometer_logs", "fuel_logs", "service_records"].includes(kind)) {
      const peers = (
        await Promise.all(
          ["odometer_logs", "fuel_logs", "service_records"].map((k) =>
            db.records(k).where("vehicleId").equals(vehicleId).toArray(),
          ),
        )
      )
        .flat()
        .filter((x) => x.id !== row.id);
      const km = Number(clean.odometer);
      if (
        peers.some(
          (x) =>
            (x.data.date < clean.date && Number(x.data.odometer) > km) ||
            (x.data.date > clean.date && Number(x.data.odometer) < km),
        )
      )
        throw Error(
          "Kilometrajul contrazice istoricul. Corectează mai întâi citirile afectate.",
        );
    }
    const duplicates = await db
      .records(kind)
      .where("vehicleId")
      .equals(row.vehicleId)
      .toArray();
    if (
      [
        "fuel_logs",
        "service_records",
        "odometer_logs",
        "expenses",
        "budgets",
        "expense_categories",
      ].includes(kind) &&
      duplicates.some(
        (x) =>
          x.id !== row.id && JSON.stringify(x.data) === JSON.stringify(clean),
      )
    )
      throw Error("Înregistrare duplicată.");
    if (
      kind === "budgets" &&
      duplicates.some((x) => x.id !== row.id && x.data.month === clean.month)
    )
      throw Error("Există deja un buget pentru această lună.");
    if (
      ["tire_checks", "tire_events"].includes(kind) &&
      (await db.records("tire_sets").get(clean.setId))?.vehicleId !== vehicleId
    )
      throw Error("Set anvelope invalid.");
    if (kind === "service_records" && clean.taskId) {
      const task = await db.records("maintenance_tasks").get(clean.taskId);
      if (!task || task.vehicleId !== vehicleId)
        throw Error("Operațiune planificată invalidă.");
      if (!confirmedService)
        throw Error("Confirmă actualizarea planului de întreținere.");
      const later = await db
        .records("service_records")
        .where("vehicleId")
        .equals(vehicleId)
        .toArray();
      if (
        later.some(
          (x) =>
            x.id !== row.id &&
            x.data.taskId === clean.taskId &&
            x.data.date > clean.date,
        )
      )
        throw Error("O intervenție mai nouă actualizează deja acest plan.");
      await db.records("maintenance_tasks").put({
        ...task,
        revision: task.revision + 1,
        updatedAt: now,
        baseline: task.baseline ?? {
          lastDate: task.data.lastDate,
          lastOdometer: task.data.lastOdometer,
        },
        data: {
          ...task.data,
          lastDate: clean.date,
          lastOdometer: clean.odometer,
        },
      });
    }
    await db.records(kind).put(row);
    if (kind === "service_records") {
      for (const taskId of new Set(
        [existing?.data.taskId, clean.taskId].filter(Boolean) as string[],
      ))
        await refreshTask(taskId);
    }
    if (kind === "maintenance_tasks") await refreshTask(row.id);
    if (["fuel_logs", "service_records", "documents"].includes(kind)) {
      const source = kind + ":" + row.id;
      const old = await db
        .records("expenses")
        .where("source")
        .equals(source)
        .first();
      const amount = recordCost(kind, row);
      if (amount > 0) {
        await db.records("expenses").put({
          id: old?.id ?? id(),
          vehicleId,
          createdAt: old?.createdAt ?? now,
          updatedAt: now,
          revision: (old?.revision ?? 0) + 1,
          source,
          data: {
            date: clean.date || clean.issueDate || today(),
            category:
              kind === "fuel_logs"
                ? "Combustibil"
                : kind === "service_records"
                  ? "Service"
                  : "Asigurări / Acte",
            description: clean.description || clean.name || "Alimentare",
            amount: (amount / 100).toFixed(2),
            notes: "Legată automat de înregistrarea sursă.",
          },
        });
      } else if (old) await db.records("expenses").delete(old.id);
    }
    if (kind === "tire_sets" && clean.installed === "Da") {
      for (const other of duplicates.filter(
        (x) => x.id !== row.id && x.data.installed === "Da",
      )) {
        await db.records(kind).put({
          ...other,
          revision: other.revision + 1,
          updatedAt: now,
          data: { ...other.data, installed: "Nu" },
        });
        await db.records("tire_events").put({
          id: id(),
          vehicleId,
          createdAt: now,
          updatedAt: now,
          revision: 1,
          data: validateData("tire_events", {
            date: clean.installDate || today(),
            setId: other.id,
            action: "Demontare",
            odometer: clean.installOdometer,
            notes: "Demontare înregistrată la selectarea altui set montat.",
          }),
        });
      }
    }
    if (
      kind === "tire_sets" &&
      (!existing ||
        clean.installed !== existing.data.installed ||
        clean.installDate !== existing.data.installDate ||
        clean.installOdometer !== existing.data.installOdometer)
    ) {
      const eventData = validateData("tire_events", {
        date: clean.installDate || today(),
        setId: row.id,
        action: clean.installed === "Da" ? "Montare" : "Demontare",
        odometer: clean.installOdometer,
        notes: "Înregistrat automat la actualizarea setului.",
      });
      await db.records("tire_events").put({
        id: id(),
        vehicleId,
        createdAt: now,
        updatedAt: now,
        revision: 1,
        data: eventData,
      });
    }
    for (const a of prepared) await db.attachments.add(a);
    await db.audit_logs.add(
      audit(existing ? "update" : "create", kind, row.id),
    );
  });
  return row;
}
export async function remove(kind: string, row: Entity) {
  await db.transaction("rw", db.tables, async () => {
    if (kind === "expenses" && row.source)
      throw Error("Șterge înregistrarea sursă.");
    const latest = await db.records(kind).get(row.id);
    if (!latest || latest.revision !== row.revision)
      throw Error("Înregistrarea a fost modificată. Reîncarcă.");
    if (kind === "vehicles") {
      for (const k of kinds.filter((k) => k !== "vehicles"))
        await db.records(k).where("vehicleId").equals(row.id).delete();
      await db.attachments.where("vehicleId").equals(row.id).delete();
    } else {
      if (
        kind === "tire_sets" &&
        (
          await db
            .records("tire_checks")
            .where("vehicleId")
            .equals(row.vehicleId)
            .toArray()
        ).some((x) => x.data.setId === row.id)
      )
        throw Error("Setul are inspecții. Păstrează-l pentru istoric.");
      if (kind === "tire_sets") {
        for (const event of await db
          .records("tire_events")
          .where("vehicleId")
          .equals(row.vehicleId)
          .toArray()) {
          if (event.data.setId === row.id) {
            await db.attachments.where("recordId").equals(event.id).delete();
            await db.records("tire_events").delete(event.id);
          }
        }
      }
      await db.attachments.where("recordId").equals(row.id).delete();
      await db
        .records("expenses")
        .where("source")
        .equals(kind + ":" + row.id)
        .delete();
    }
    if (
      kind === "maintenance_tasks" &&
      (
        await db
          .records("service_records")
          .where("vehicleId")
          .equals(row.vehicleId)
          .toArray()
      ).some((x) => x.data.taskId === row.id)
    )
      throw Error(
        "Operațiunea este legată de istoricul service. Elimină mai întâi legătura din intervenții.",
      );
    await db.records(kind).delete(row.id);
    if (kind === "service_records" && row.data.taskId)
      await refreshTask(row.data.taskId);
    await db.audit_logs.add(audit("delete", kind, row.id));
  });
}
const attachmentSchema = z
  .object({
    id: z.uuid(),
    vehicleId: z.uuid(),
    recordId: z.uuid(),
    kind: z.string(),
    name: z.string().min(1).max(200),
    mime: z.enum(["application/pdf", "image/jpeg", "image/png"]),
    data: z.string().max(7500000),
    createdAt: z.iso.datetime(),
  })
  .strict();
function magic(bytes: Uint8Array, mime: string) {
  return mime === "application/pdf"
    ? String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-"
    : mime === "image/png"
      ? bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10"
      : bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
}
export async function readAttachment(
  file: File,
  kind: string,
  vehicleId: string,
  recordId: string,
): Promise<Attachment> {
  if (file.size > 5 * 1024 * 1024)
    throw Error("Atașament prea mare: maxim 5 MB.");
  if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type))
    throw Error("Sunt permise numai PDF, JPG și PNG.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!magic(bytes, file.type))
    throw Error("Conținutul fișierului nu corespunde tipului declarat.");
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error("Fișierul nu poate fi citit."));
    reader.readAsDataURL(file);
  });
  return {
    id: id(),
    vehicleId,
    recordId,
    kind,
    name: file.name
      .split("")
      .map((c) => (c.charCodeAt(0) < 32 || '/\\<>:"|?*'.includes(c) ? "_" : c))
      .join("")
      .slice(0, 200),
    mime: file.type,
    data,
    createdAt: new Date().toISOString(),
  };
}
export async function snapshot() {
  return db.transaction("r", db.tables, async () => ({
    format: "jarvis-auto",
    version: 1,
    exportedAt: new Date().toISOString(),
    records: Object.fromEntries(
      await Promise.all(
        kinds.map(async (k) => [k, await db.records(k).toArray()]),
      ),
    ),
    attachments: await db.attachments.toArray(),
    settings: await db.settings.toArray(),
    audit: await db.audit_logs.toArray(),
  }));
}
export type Backup = Awaited<ReturnType<typeof snapshot>>;
export function parseBackup(text: string): Backup {
  if (text.length > 50 * 1024 * 1024)
    throw Error("Backup prea mare (maxim 50 MB).");
  const raw = z
    .object({
      format: z.literal("jarvis-auto"),
      version: z.literal(1),
      exportedAt: z.iso.datetime(),
      records: z.record(z.string(), z.array(entitySchema)),
      attachments: z.array(attachmentSchema),
      settings: z.array(
        z
          .object({ key: z.string().max(100), value: z.string().max(10000) })
          .strict(),
      ),
      audit: z.array(
        z
          .object({
            id: z.uuid(),
            at: z.iso.datetime(),
            action: z.string(),
            kind: z.string(),
            recordId: z.string(),
          })
          .strict(),
      ),
    })
    .strict()
    .parse(JSON.parse(text));
  if (
    Object.keys(raw.records).some((k) => !kinds.includes(k)) ||
    kinds.some((k) => !Array.isArray(raw.records[k]))
  )
    throw Error("Colecții backup incompatibile.");
  const vehicles = new Set(raw.records.vehicles.map((x) => x.id));
  const unique = new Set<string>();
  for (const kind of kinds)
    for (const e of raw.records[kind]) {
      if (unique.has(e.id)) throw Error("ID duplicat în backup.");
      unique.add(e.id);
      if (kind !== "vehicles" && !vehicles.has(e.vehicleId))
        throw Error("Înregistrare fără vehicul.");
      const clean = validateData(kind, e.data);
      if (JSON.stringify(clean) !== JSON.stringify(e.data))
        throw Error("Câmpuri backup nevalide.");
    }
  const byId = new Map(
    Object.values(raw.records)
      .flat()
      .map((x) => [x.id, x]),
  );
  const sources = new Set<string>();
  for (const e of raw.records.expenses)
    if (e.source) {
      if (sources.has(e.source)) throw Error("Cheltuială legată duplicată.");
      sources.add(e.source);
      const [kind, sourceId] = e.source.split(":");
      const source = raw.records[kind]?.find((x) => x.id === sourceId);
      if (
        !["fuel_logs", "service_records", "documents"].includes(kind) ||
        !source ||
        source.vehicleId !== e.vehicleId ||
        recordCost(kind, source) !== recordCost("expenses", e)
      )
        throw Error("Cheltuială legată inconsistentă.");
    }
  for (const e of raw.records.tire_checks)
    if (
      !raw.records.tire_sets.some(
        (s) => s.id === e.data.setId && s.vehicleId === e.vehicleId,
      )
    )
      throw Error("Inspecție fără set valid.");
  const attachmentIds = new Set<string>();
  for (const a of raw.attachments) {
    const parent = byId.get(a.recordId);
    if (
      attachmentIds.has(a.id) ||
      !parent ||
      !raw.records[a.kind]?.some((x) => x.id === a.recordId) ||
      !vehicles.has(a.vehicleId) ||
      (a.kind === "vehicles" ? parent.id : parent.vehicleId) !== a.vehicleId
    )
      throw Error("Atașament fără proprietar valid.");
    attachmentIds.add(a.id);
    if (!a.data.startsWith("data:" + a.mime + ";base64,"))
      throw Error("Atașament invalid.");
    const decoded = Uint8Array.from(atob(a.data.split(",")[1]), (c) =>
      c.charCodeAt(0),
    );
    if (decoded.length > 5 * 1024 * 1024 || !magic(decoded, a.mime))
      throw Error("Conținut atașament invalid.");
  }
  for (const record of raw.records.service_records)
    if (
      record.data.taskId &&
      !raw.records.maintenance_tasks.some(
        (t) => t.id === record.data.taskId && t.vehicleId === record.vehicleId,
      )
    )
      throw Error("Intervenție fără plan valid.");
  for (const event of raw.records.tire_events)
    if (
      !raw.records.tire_sets.some(
        (t) => t.id === event.data.setId && t.vehicleId === event.vehicleId,
      )
    )
      throw Error("Schimb fără set valid.");
  for (const task of raw.records.maintenance_tasks)
    if (task.baseline)
      validateData("maintenance_tasks", { ...task.data, ...task.baseline });
  for (const kind of ["fuel_logs", "service_records", "documents"])
    for (const source of raw.records[kind])
      if (
        recordCost(kind, source) > 0 &&
        !raw.records.expenses.some((e) => e.source === kind + ":" + source.id)
      )
        throw Error("Lipsește cheltuiala legată de sursă.");
  for (const vehicleId of vehicles) {
    const budgets = new Set<string>();
    for (const budget of raw.records.budgets.filter(
      (e) => e.vehicleId === vehicleId,
    )) {
      if (budgets.has(budget.data.month))
        throw Error("Buget duplicat pentru aceeași lună.");
      budgets.add(budget.data.month);
    }
    const logs = ["odometer_logs", "fuel_logs", "service_records"]
      .flatMap((k) => raw.records[k])
      .filter((e) => e.vehicleId === vehicleId)
      .sort(
        (a, b) =>
          a.data.date.localeCompare(b.data.date) ||
          Number(a.data.odometer) - Number(b.data.odometer),
      );
    for (let i = 1; i < logs.length; i++)
      if (
        logs[i].data.date !== logs[i - 1].data.date &&
        Number(logs[i].data.odometer) < Number(logs[i - 1].data.odometer)
      )
        throw Error("Istoric kilometraj inconsistent.");
    if (
      raw.records.tire_sets.filter(
        (e) => e.vehicleId === vehicleId && e.data.installed === "Da",
      ).length > 1
    )
      throw Error("Mai multe seturi de anvelope marcate ca montate.");
  }
  return raw;
}
export async function restore(backup: Backup, replace: boolean) {
  const valid = parseBackup(JSON.stringify(backup));
  await db.transaction("rw", db.tables, async () => {
    if (replace) {
      for (const table of db.tables) await table.clear();
    } else {
      for (const kind of kinds) {
        for (const row of valid.records[kind]) {
          const existing = await db.records(kind).get(row.id);
          if (existing && JSON.stringify(existing) !== JSON.stringify(row))
            throw Error(
              "Conflict la " +
                kind +
                ". Nu s-a importat nimic. Folosește înlocuire doar după backup.",
            );
        }
      }
      for (const a of valid.attachments) {
        const existing = await db.attachments.get(a.id);
        if (existing && JSON.stringify(existing) !== JSON.stringify(a))
          throw Error("Conflict de atașament.");
      }
    }
    if (!replace) {
      const current = await snapshot();
      const merged = {
        ...valid,
        records: Object.fromEntries(
          kinds.map((kind) => {
            const byId = new Map(
              current.records[kind].map((row: Entity) => [row.id, row]),
            );
            for (const row of valid.records[kind]) byId.set(row.id, row);
            return [kind, [...byId.values()]];
          }),
        ),
        attachments: [
          ...new Map(
            [...current.attachments, ...valid.attachments].map((a) => [
              a.id,
              a,
            ]),
          ).values(),
        ],
      };
      parseBackup(JSON.stringify(merged));
    }
    for (const kind of kinds)
      await db.records(kind).bulkPut(valid.records[kind]);
    await db.attachments.bulkPut(valid.attachments);
    if (replace) {
      await db.settings.bulkPut(valid.settings);
      await db.audit_logs.bulkPut(valid.audit);
    }
    await db.audit_logs.add(audit("restore", "backup", valid.exportedAt));
  });
}
export function download(
  name: string,
  data: string | Blob,
  type = "application/json",
) {
  const url = URL.createObjectURL(
    data instanceof Blob ? data : new Blob([data], { type }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function exportCSV(rows: Entity[]) {
  const keys = ["date", "category", "description", "amount", "notes"];
  const cell = (s: string) =>
    '"' + (/^[=+@\-\t\r]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"';
  return (
    "\uFEFF" +
    [keys, ...rows.map((e) => keys.map((k) => e.data[k] ?? ""))]
      .map((row) => row.map(cell).join(","))
      .join("\r\n")
  );
}

async function refreshTask(taskId: string) {
  const task = await db.records("maintenance_tasks").get(taskId);
  if (!task) return;
  const baseline = task.baseline ?? {
    lastDate: task.data.lastDate,
    lastOdometer: task.data.lastOdometer,
  };
  const latest = (
    await db
      .records("service_records")
      .where("vehicleId")
      .equals(task.vehicleId)
      .toArray()
  )
    .filter((x) => x.data.taskId === taskId)
    .sort(
      (a, b) =>
        b.data.date.localeCompare(a.data.date) ||
        Number(b.data.odometer) - Number(a.data.odometer),
    )[0];
  const reference =
    latest && latest.data.date >= baseline.lastDate
      ? { lastDate: latest.data.date, lastOdometer: latest.data.odometer }
      : baseline;
  await db.records("maintenance_tasks").put({
    ...task,
    baseline,
    revision: task.revision + 1,
    updatedAt: new Date().toISOString(),
    data: { ...task.data, ...reference },
  });
}

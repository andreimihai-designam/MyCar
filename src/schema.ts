import { z } from "zod";
export type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "select" | "textarea";
  required?: boolean;
  options?: string[];
  min?: number;
  max?: number;
};
export type Definition = { label: string; singular: string; fields: Field[] };
const f = (
  key: string,
  label: string,
  type: Field["type"] = "text",
  required = false,
  extra: Partial<Field> = {},
): Field => ({ key, label, type, required, ...extra });
export const fluidStates = [
  "Necunoscut",
  "Normal",
  "Aproape de minim",
  "Sub minim",
  "Peste maxim",
  "Necesită verificare",
];
export const maintenanceNames = [
  "Ulei motor",
  "Filtru ulei",
  "Filtru aer",
  "Filtru habitaclu",
  "Filtru combustibil",
  "Distribuție",
  "Pompă apă",
  "Curea accesorii",
  "Lichid frână",
  "Antigel",
  "Plăcuțe frână",
  "Discuri frână",
  "Baterie",
  "Ambreiaj",
  "DPF",
  "EGR",
  "Suspensie",
  "Geometrie roți",
  "Personalizat",
];
export const categories = [
  "Combustibil",
  "Service",
  "Piese",
  "Asigurări",
  "Taxe drum",
  "ITP",
  "Anvelope",
  "Parcare",
  "Curățare",
  "Accesorii",
  "Altele",
];
const date = f("date", "Data", "date", true),
  odo = f("odometer", "Kilometraj (km)", "number", true, {
    min: 0,
    max: 9999999,
  }),
  notes = f("notes", "Observații", "textarea");
const cost = f("cost", "Cost total (RON)", "number", false, {
  min: 0,
  max: 100000000,
});
export const definitions: Record<string, Definition> = {
  vehicles: {
    label: "Garaj",
    singular: "Vehicul",
    fields: [
      f("brand", "Marcă", "text", true),
      f("model", "Model", "text", true),
      f("generation", "Generație"),
      f("year", "An fabricație", "number", false, { min: 1886, max: 2100 }),
      f("engine", "Motorizare"),
      f("engineCode", "Cod motor"),
      f("hp", "Putere CP", "number", false, { min: 0 }),
      f("kw", "Putere kW", "number", false, { min: 0 }),
      f("fuel", "Combustibil", "select", false, {
        options: ["Diesel", "Benzină", "Hibrid", "Electric", "GPL", "Altele"],
      }),
      f("transmission", "Transmisie", "select", false, {
        options: ["Manuală", "Automată", "Altele"],
      }),
      f("plate", "Număr înmatriculare"),
      f("vin", "VIN"),
      f("tank", "Capacitate rezervor (litri)", "number", false, {
        min: 1,
        max: 1000,
      }),
      f("purchaseDate", "Data cumpărării", "date"),
      f("purchasePrice", "Preț cumpărare (RON)", "number", false, { min: 0 }),
      notes,
    ],
  },
  odometer_logs: {
    label: "Kilometraj",
    singular: "Citire kilometraj",
    fields: [date, odo, notes],
  },
  fluid_checks: {
    label: "Lichide și baterie",
    singular: "Verificare",
    fields: [
      date,
      f("fluid", "Lichid / componentă", "text", true),
      f("status", "Stare", "select", true, { options: fluidStates }),
      notes,
    ],
  },
  fuel_logs: {
    label: "Alimentări",
    singular: "Alimentare",
    fields: [
      date,
      odo,
      f("liters", "Cantitate (litri)", "number", true, {
        min: 0.01,
        max: 1000,
      }),
      f("price", "Preț pe litru (RON)", "number", true, {
        min: 0.001,
        max: 1000,
      }),
      f("full", "Rezervor plin", "select", true, { options: ["Da", "Nu"] }),
      f("station", "Stație"),
      notes,
    ],
  },
  documents: {
    label: "Acte",
    singular: "Document / reînnoire",
    fields: [
      f("name", "Tip document", "select", true, {
        options: [
          "RCA",
          "ITP",
          "Rovinietă",
          "CASCO",
          "Certificat înmatriculare",
          "CIV",
          "Impozit",
          "Cumpărare",
          "Personalizat",
        ],
      }),
      f("customName", "Denumire personalizată"),
      f("issueDate", "Data emiterii", "date"),
      f("expiry", "Data expirării", "date"),
      f("number", "Număr document"),
      f("provider", "Furnizor"),
      cost,
      notes,
    ],
  },
  maintenance_tasks: {
    label: "Plan întreținere",
    singular: "Operațiune planificată",
    fields: [
      f("name", "Operațiune", "select", true, { options: maintenanceNames }),
      f("customName", "Denumire personalizată"),
      f("lastDate", "Ultima efectuare", "date"),
      f("lastOdometer", "Km la ultima efectuare", "number", false, { min: 0 }),
      f("intervalKm", "Interval kilometri confirmat", "number", false, {
        min: 1,
      }),
      f("intervalMonths", "Interval luni confirmat", "number", false, {
        min: 1,
        max: 1200,
      }),
      f("warnKm", "Prag avertizare (km)", "number", false, { min: 0 }),
      f("secondWarnKm", "Al doilea prag (km)", "number", false, { min: 0 }),
      f("estimatedCost", "Cost viitor estimat (RON)", "number", false, {
        min: 0,
        max: 100000000,
      }),
      notes,
    ],
  },
  service_records: {
    label: "Istoric service",
    singular: "Intervenție service",
    fields: [
      date,
      odo,
      f("workshop", "Atelier"),
      f("description", "Lucrări efectuate", "textarea", true),
      f("parts", "Piese", "textarea"),
      f("labor", "Manoperă / operațiuni", "textarea"),
      f("partsCost", "Cost piese (RON)", "number", false, { min: 0 }),
      f("laborCost", "Cost manoperă (RON)", "number", false, { min: 0 }),
      f("warranty", "Garanție"),
      f("taskId", "Operațiune planificată actualizată", "select", false, {
        options: [],
      }),
      notes,
    ],
  },
  expenses: {
    label: "Costuri",
    singular: "Cheltuială",
    fields: [
      date,
      f("category", "Categorie", "text", true),
      f("description", "Descriere", "text", true),
      f("amount", "Sumă (RON)", "number", true, { min: 0, max: 100000000 }),
      notes,
    ],
  },
  tire_sets: {
    label: "Seturi anvelope",
    singular: "Set anvelope",
    fields: [
      f("name", "Denumire set", "text", true),
      f("size", "Dimensiuni"),
      f("brand", "Marcă și model"),
      f("season", "Sezon", "select", true, {
        options: ["Vară", "Iarnă", "All season"],
      }),
      f("dot", "DOT"),
      f("installed", "Montat pe vehicul", "select", true, {
        options: ["Da", "Nu"],
      }),
      f("installDate", "Data montării", "date"),
      f("installOdometer", "Kilometraj la montare", "number", false, {
        min: 0,
      }),
      f("frontTarget", "Presiune față confirmată (bar)", "number", false, {
        min: 0.1,
        max: 10,
      }),
      f("rearTarget", "Presiune spate confirmată (bar)", "number", false, {
        min: 0.1,
        max: 10,
      }),
      notes,
    ],
  },
  tire_checks: {
    label: "Inspecții roți",
    singular: "Inspecție roți",
    fields: [
      date,
      f("setId", "Set anvelope", "select", true, { options: [] }),
      ...["FL", "FR", "RL", "RR"].flatMap((p, i) => [
        f(
          p + "Pressure",
          ["Stânga față", "Dreapta față", "Stânga spate", "Dreapta spate"][i] +
            " (bar)",
          "number",
          false,
          { min: 0, max: 10 },
        ),
        f(p + "Tread", "Profil " + p + " (mm)", "number", false, {
          min: 0,
          max: 30,
        }),
      ]),
      notes,
    ],
  },
  tire_events: {
    label: "Istoric schimburi roți",
    singular: "Schimb anvelope",
    fields: [
      date,
      f("setId", "Set anvelope", "select", true, { options: [] }),
      f("action", "Acțiune", "select", true, {
        options: ["Montare", "Demontare"],
      }),
      f("odometer", "Kilometraj (km)", "number", false, { min: 0 }),
      notes,
    ],
  },
  expense_categories: {
    label: "Categorii",
    singular: "Categorie personalizată",
    fields: [f("name", "Denumire", "text", true)],
  },
  budgets: {
    label: "Bugete",
    singular: "Buget lunar",
    fields: [
      f("month", "Lună (AAAA-LL)", "text", true),
      f("amount", "Buget (RON)", "number", true, { min: 0, max: 100000000 }),
    ],
  },
  fuel_estimates: {
    label: "Estimări combustibil",
    singular: "Estimare manuală",
    fields: [
      date,
      f("percentage", "Nivel estimat (%)", "number", true, {
        min: 0,
        max: 100,
      }),
      notes,
    ],
  },
};
export type Entity = {
  id: string;
  vehicleId: string;
  createdAt: string;
  updatedAt: string;
  revision: number;
  data: Record<string, string>;
  archived?: boolean;
  source?: string;
  baseline?: { lastDate: string; lastOdometer: string };
};
export const entitySchema = z
  .object({
    id: z.uuid(),
    vehicleId: z.string(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    revision: z.number().int().positive(),
    data: z.record(z.string(), z.string().max(10000)),
    archived: z.boolean().optional(),
    source: z.string().optional(),
    baseline: z
      .object({ lastDate: z.string(), lastOdometer: z.string() })
      .strict()
      .optional(),
  })
  .strict();
const isoDate = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
export function validateData(
  kind: string,
  input: Record<string, string>,
): Record<string, string> {
  const definition = definitions[kind];
  if (!definition) throw Error("Tip de înregistrare necunoscut.");
  const data: Record<string, string> = {};
  for (const field of definition.fields) {
    const value = (input[field.key] ?? "").trim();
    if (value.length > 10000) throw Error(field.label + ": text prea lung.");
    if (field.required && !value)
      throw Error("Completează " + field.label + ".");
    if (
      value &&
      field.type === "number" &&
      (!/^\d+(?:[.,]\d{1,4})?$/.test(value) ||
        !Number.isFinite(Number(value.replace(",", "."))) ||
        (field.min !== undefined &&
          Number(value.replace(",", ".")) < field.min) ||
        (field.max !== undefined &&
          Number(value.replace(",", ".")) > field.max))
    )
      throw Error(field.label + ": valoare invalidă.");
    if (value && field.type === "date" && !isoDate(value))
      throw Error(field.label + ": dată invalidă.");
    if (
      value &&
      field.type === "select" &&
      field.options?.length &&
      !field.options.includes(value)
    )
      throw Error(field.label + ": opțiune invalidă.");
    data[field.key] = field.type === "number" ? value.replace(",", ".") : value;
  }
  if (kind === "budgets" && !/^\d{4}-(0[1-9]|1[0-2])$/.test(data.month))
    throw Error("Luna trebuie să fie AAAA-LL.");
  if (
    kind === "vehicles" &&
    data.vin &&
    !/^[A-HJ-NPR-Z0-9]{17}$/i.test(data.vin)
  )
    throw Error("VIN trebuie să conțină 17 caractere valide (fără I, O, Q).");
  if (
    kind === "documents" &&
    data.expiry &&
    data.issueDate &&
    data.expiry < data.issueDate
  )
    throw Error("Expirarea precede emiterea.");
  if (
    kind === "maintenance_tasks" &&
    ((data.intervalKm && !data.lastOdometer) ||
      (data.intervalMonths && !data.lastDate))
  )
    throw Error(
      "Completează referința ultimei efectuări pentru intervalul ales.",
    );
  if (
    [
      "odometer_logs",
      "fluid_checks",
      "fuel_logs",
      "service_records",
      "tire_checks",
      "fuel_estimates",
    ].includes(kind) &&
    data.date > today()
  )
    throw Error("Observațiile nu pot fi înregistrate în viitor.");
  for (const field of definition.fields) {
    const value = data[field.key];
    if (field.type === "number" && value) {
      if (Number(value) > 1000000000)
        throw Error(field.label + ": valoare prea mare.");
      if (
        [
          "odometer",
          "lastOdometer",
          "installOdometer",
          "intervalKm",
          "intervalMonths",
          "warnKm",
          "secondWarnKm",
          "year",
          "hp",
          "kw",
        ].includes(field.key) &&
        !Number.isInteger(Number(value))
      )
        throw Error(field.label + ": folosește un număr întreg.");
      if (
        [
          "cost",
          "partsCost",
          "laborCost",
          "amount",
          "purchasePrice",
          "estimatedCost",
        ].includes(field.key) &&
        (value.split(".")[1]?.length || 0) > 2
      )
        throw Error(field.label + ": maxim două zecimale.");
      if (field.key === "liters" && (value.split(".")[1]?.length || 0) > 3)
        throw Error("Cantitatea permite maxim trei zecimale.");
    }
  }
  return data;
}
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Bucharest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export function daysUntil(date: string, now = today()) {
  return Math.round(
    (Date.parse(date + "T00:00:00Z") - Date.parse(now + "T00:00:00Z")) /
      86400000,
  );
}
export function addMonths(date: string, months: number) {
  const d = new Date(date + "T00:00:00Z");
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const end = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  d.setUTCDate(Math.min(day, end));
  return d.toISOString().slice(0, 10);
}
export function scaled(value: string, places = 2): bigint {
  if (!/^\d+(?:\.\d{1,4})?$/.test(value)) throw Error("Număr zecimal invalid.");
  const [whole, fraction = ""] = value.split(".");
  const padded = (fraction + "0".repeat(places)).slice(0, places);
  return (
    BigInt(whole) * 10n ** BigInt(places) +
    BigInt(padded || "0") +
    (Number(fraction[places] ?? 0) >= 5 ? 1n : 0n)
  );
}
export const money = (bani: number) =>
  new Intl.NumberFormat("ro-RO", { style: "currency", currency: "RON" }).format(
    bani / 100,
  );
export const bani = (value: string) => Number(scaled(value || "0"));
export function fuelCost(liters: string, price: string) {
  return Number((scaled(liters, 3) * scaled(price, 4) + 50000n) / 100000n);
}
export function recordCost(kind: string, e: Entity) {
  return kind === "fuel_logs"
    ? fuelCost(e.data.liters, e.data.price)
    : kind === "service_records"
      ? bani(e.data.partsCost) + bani(e.data.laborCost)
      : kind === "documents"
        ? bani(e.data.cost)
        : bani(e.data.amount);
}
export function consumption(logs: Entity[]) {
  const rows = logs
    .slice()
    .sort(
      (a, b) =>
        a.data.date.localeCompare(b.data.date) ||
        Number(a.data.odometer) - Number(b.data.odometer),
    );
  let anchor: Entity | undefined;
  let liters = 0,
    totalLiters = 0,
    totalKm = 0,
    cost = 0,
    totalCost = 0;
  const intervals: { km: number; liters: number; value: number }[] = [];
  for (const row of rows) {
    if (!anchor) {
      if (row.data.full === "Da") anchor = row;
      continue;
    }
    liters += Number(row.data.liters);
    cost += fuelCost(row.data.liters, row.data.price || "0");
    if (row.data.full === "Da") {
      const km = Number(row.data.odometer) - Number(anchor.data.odometer);
      if (km > 0) {
        intervals.push({ km, liters, value: (liters / km) * 100 });
        totalKm += km;
        totalLiters += liters;
        totalCost += cost;
      }
      anchor = row;
      liters = 0;
      cost = 0;
    }
  }
  return {
    intervals,
    average: totalKm ? (totalLiters / totalKm) * 100 : null,
    totalKm,
    totalLiters,
    totalCost,
  };
}
export function currentOdometer(rows: Entity[]) {
  return rows
    .slice()
    .sort(
      (a, b) =>
        b.data.date.localeCompare(a.data.date) ||
        b.createdAt.localeCompare(a.createdAt),
    )[0];
}
export function maintenanceStatus(
  task: Entity,
  current: number | null,
  now = today(),
) {
  const d = task.data;
  const dueDate =
    d.lastDate && d.intervalMonths
      ? addMonths(d.lastDate, Number(d.intervalMonths))
      : null;
  const km =
    d.lastOdometer !== "" && d.intervalKm && current !== null
      ? Number(d.lastOdometer) + Number(d.intervalKm) - current
      : null;
  const days = dueDate ? daysUntil(dueDate, now) : null;
  return {
    dueDate,
    km,
    days,
    overdue: (km !== null && km <= 0) || (days !== null && days <= 0),
  };
}
export const titleOf = (e: Entity) =>
  e.data.customName ||
  e.data.name ||
  e.data.description ||
  e.data.fluid ||
  e.data.station ||
  e.data.month ||
  [e.data.brand, e.data.model].filter(Boolean).join(" ") ||
  e.data.date ||
  "Înregistrare";

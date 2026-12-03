import {
  consumption,
  currentOdometer,
  daysUntil,
  maintenanceStatus,
  money,
  bani,
  today,
  titleOf,
  type Entity,
} from "./schema";
export type Recommendation = {
  id: string;
  priority: number;
  title: string;
  reason: string;
  module: string;
};
export function recommendations(
  records: Record<string, Entity[]>,
  settings: Record<string, string>,
  now = today(),
): Recommendation[] {
  const result: Recommendation[] = [];
  const add = (
    id: string,
    priority: number,
    title: string,
    reason: string,
    module: string,
  ) => result.push({ id, priority, title, reason, module });
  const odo = currentOdometer([
    ...records.odometer_logs,
    ...records.fuel_logs,
    ...records.service_records,
  ]);
  const km = odo ? Number(odo.data.odometer) : null;
  for (const name of new Set([
    "RCA",
    "ITP",
    "Rovinietă",
    ...records.documents.map((d) =>
      d.data.name === "Personalizat"
        ? d.data.customName || "Personalizat"
        : d.data.name,
    ),
  ])) {
    const doc = records.documents
      .filter(
        (e) =>
          (e.data.name === "Personalizat"
            ? e.data.customName || "Personalizat"
            : e.data.name) === name && e.data.expiry,
      )
      .sort((a, b) => b.data.expiry.localeCompare(a.data.expiry))[0];
    if (!doc)
      add(
        "missing-" + name,
        3,
        name + ": lipsesc datele",
        "Adaugă documentul pentru calculul termenului.",
        "documents",
      );
    else {
      const days = daysUntil(doc.data.expiry, now);
      if (days <= Number(settings.documentDays || 30))
        add(
          "doc-" + doc.id,
          days < 0 ? 0 : days <= 7 ? 1 : 2,
          name +
            ": " +
            (days < 0
              ? "expirat de " + Math.abs(days) + " zile"
              : days === 0
                ? "expiră astăzi"
                : days + " zile rămase"),
          "Expirare înregistrată: " +
            doc.data.expiry +
            ". Verifică documentul original.",
          "documents",
        );
    }
  }
  for (const task of records.maintenance_tasks) {
    const status = maintenanceStatus(task, km, now);
    const warn = Number(
      task.data.warnKm || (task.data.name === "Distribuție" ? "5000" : "1000"),
    );
    const second = Number(
      task.data.secondWarnKm ||
        (task.data.name === "Distribuție" ? "1000" : "500"),
    );
    if (
      status.overdue ||
      (status.km !== null && status.km <= warn) ||
      (status.days !== null &&
        status.days <= Number(settings.maintenanceDays || 30))
    )
      add(
        "task-" + task.id,
        status.overdue ? 1 : status.km !== null && status.km <= second ? 1 : 2,
        titleOf(task) + ": " + (status.overdue ? "termen atins" : "se apropie"),
        [
          status.km !== null ? status.km + " km rămași" : "",
          status.days !== null ? status.days + " zile rămase" : "",
        ]
          .filter(Boolean)
          .join(" · ") + ". Interval configurat de tine.",
        "maintenance_tasks",
      );
  }
  if (!odo)
    add(
      "odometer",
      3,
      "Adaugă kilometrajul",
      "Nu există o citire actuală. Referințele istorice nu sunt folosite automat.",
      "odometer_logs",
    );
  else if (-daysUntil(odo.data.date, now) >= Number(settings.odometerDays || 7))
    add(
      "odometer",
      2,
      "Actualizează kilometrajul",
      "Ultima citire: " +
        odo.data.date +
        ". Recomandările de service folosesc această valoare.",
      "odometer_logs",
    );
  const fluidNames = [
    ...new Set([
      "Ulei motor",
      "Antigel",
      "Lichid frână",
      "Lichid parbriz",
      "Baterie",
      ...records.fluid_checks.map((e) => e.data.fluid),
    ]),
  ];
  for (const fluid of fluidNames) {
    const checks = records.fluid_checks
      .filter((e) => e.data.fluid === fluid)
      .sort(
        (a, b) =>
          b.data.date.localeCompare(a.data.date) ||
          b.createdAt.localeCompare(a.createdAt),
      );
    const latest = checks[0];
    if (
      !latest ||
      -daysUntil(latest.data.date, now) >= Number(settings.fluidDays || 30)
    )
      add(
        "fluid-" + fluid,
        3,
        fluid + ": verificare recomandată",
        latest
          ? "Ultima observație: " + latest.data.date
          : "Nu există observații. Introdu manual rezultatul verificării.",
        "fluid_checks",
      );
    else if (
      [
        "Sub minim",
        "Peste maxim",
        "Aproape de minim",
        "Necesită verificare",
      ].includes(latest.data.status)
    ) {
      const repeated =
        checks
          .slice(0, 3)
          .filter((e) =>
            ["Sub minim", "Aproape de minim"].includes(e.data.status),
          ).length >= 2;
      add(
        "fluid-" + fluid,
        latest.data.status === "Sub minim" ? 1 : 2,
        fluid + ": " + latest.data.status,
        "Observație manuală din " +
          latest.data.date +
          (repeated
            ? ". Nivel scăzut observat repetat; solicită verificare, fără diagnostic automat."
            : ". Verifică în condițiile recomandate de producător."),
        "fluid_checks",
      );
    }
  }
  const tires = records.tire_checks
    .slice()
    .sort((a, b) => b.data.date.localeCompare(a.data.date))[0];
  if (
    !tires ||
    -daysUntil(tires.data.date, now) >= Number(settings.tireDays || 30)
  )
    add(
      "tires",
      3,
      "Verifică anvelopele",
      tires
        ? "Ultima inspecție: " + tires.data.date
        : "Nu există o inspecție înregistrată.",
      "tire_checks",
    );
  if (tires) {
    const set = records.tire_sets.find((s) => s.id === tires.data.setId);
    for (const wheel of ["FL", "FR", "RL", "RR"]) {
      const pressure = tires.data[wheel + "Pressure"];
      const target =
        set?.data[wheel.startsWith("F") ? "frontTarget" : "rearTarget"];
      if (pressure && target && Number(pressure) < Number(target))
        add(
          "tire-" + wheel,
          2,
          "Presiune de verificat: " + wheel,
          "Ai înregistrat " +
            pressure +
            " bar, față de referința ta " +
            target +
            " bar. Verifică eticheta producătorului și condițiile măsurării.",
          "tire_checks",
        );
    }
  }
  const fuel = consumption(records.fuel_logs);
  if (
    settings.fuelLimit &&
    fuel.average !== null &&
    fuel.average > Number(settings.fuelLimit)
  )
    add(
      "fuel-limit",
      2,
      "Consum peste pragul personal",
      "Media calculată " +
        fuel.average.toFixed(2) +
        " l/100 km depășește pragul introdus de tine " +
        settings.fuelLimit +
        ". Verifică datele și condițiile de utilizare; nu este un diagnostic.",
      "fuel_logs",
    );
  const month = now.slice(0, 7);
  const total = records.expenses
    .filter((e) => e.data.date.startsWith(month))
    .reduce((s, e) => s + bani(e.data.amount), 0);
  const budget = records.budgets.find((e) => e.data.month === month);
  if (budget && total > bani(budget.data.amount))
    add(
      "budget-" + month,
      2,
      "Buget lunar depășit",
      "Cheltuieli " +
        money(total) +
        " / buget " +
        money(bani(budget.data.amount)) +
        ".",
      "expenses",
    );
  add(
    "report-" + month,
    3,
    "Raport lunar disponibil",
    "Deschide JARVIS pentru situația cheltuielilor și termenele înregistrate.",
    "jarvis",
  );
  return result.sort(
    (a, b) => a.priority - b.priority || a.title.localeCompare(b.title),
  );
}

import { studioMarkup, mountStudio } from "./studio/studio";
import { photoDashboard, mountPhotoDashboard } from "./studio/photos";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-ext-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-ext-600.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./styles.css";
import { registerSW } from "virtual:pwa-register";
import {
  definitions,
  categories,
  today,
  daysUntil,
  currentOdometer,
  consumption,
  maintenanceStatus,
  money,
  bani,
  recordCost,
  titleOf,
  type Entity,
  type Field,
} from "./schema";
import {
  db,
  kinds,
  save,
  remove,
  snapshot,
  parseBackup,
  restore,
  download,
  exportCSV,
  type Attachment,
} from "./data";
import { recommendations, type Recommendation } from "./assistant";
const modules = [
  ["home", "Acasă"],
  ["vehicles", "Garaj"],
  ["service_records", "Service"],
  ["expenses", "Costuri"],
  ["documents", "Acte"],
  ["jarvis", "JARVIS"],
];
const secondary = [
  ["color_studio", "Car Color Studio"],
  ["odometer_logs", "Kilometraj"],
  ["fluid_checks", "Lichide"],
  ["fuel_logs", "Alimentări"],
  ["fuel_estimates", "Nivel combustibil"],
  ["maintenance_tasks", "Întreținere"],
  ["tire_sets", "Anvelope"],
  ["tire_checks", "Inspecții roți"],
  ["tire_events", "Schimburi roți"],
  ["budgets", "Bugete"],
  ["expense_categories", "Categorii"],
  ["settings", "Setări și backup"],
];
const e = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const app = document.querySelector<HTMLDivElement>("#app")!;
let records: Record<string, Entity[]> = {};
let vehicles: Entity[] = [];
let attachments: Attachment[] = [];
let settings: Record<string, string> = {};
let active = "";
let page = "home";
let alerts: Recommendation[] = [];
let query = "";
let dashboardQuery = "";
let dateFrom = "";
let dateTo = "";
let categoryFilter = "";
let showArchived = false;
let loading = false;
const reportError = (error: unknown) =>
  toast(
    error instanceof Error
      ? error.message
      : "Operațiunea nu a reușit. Datele nu au fost confirmate.",
    true,
  );
let toastTimer: ReturnType<typeof setTimeout> | undefined;
function toast(message: string, error = false, lowPriority = false) {
  let el = document.querySelector<HTMLElement>("#toast");
  if (lowPriority && el && !el.hidden) return;
  if (toastTimer) clearTimeout(toastTimer);
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    document.body.append(el);
  }
  el.setAttribute("role", error ? "alert" : "status");
  el.textContent = message;
  el.className = error ? "toast error" : "toast";
  el.hidden = false;
  toastTimer = setTimeout(() => {
    if (el) el.hidden = true;
  }, 8000);
}
const button = (label: string, action: string, extra = "") =>
  '<button type="button" data-action="' +
  action +
  '" ' +
  extra +
  ">" +
  e(label) +
  "</button>";
const navIcon = (id: string) => {
  const paths: Record<string, string> = {
    home: '<path d="m4 10 2-6h12l2 6v9h-3v-3H7v3H4zM4 10h16M7 13h1m8 0h1"/>',
    vehicles: '<path d="m3 8 9-5 9 5v13H3zM6 21V10h12v11M6 14h12"/>',
    service_records:
      '<path d="m14 4 3 3-4 4 3 3 4-4 1 4-4 4-4-1-8 5-3-3 7-8-1-4z"/>',
    expenses:
      '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-5 5h2"/>',
    documents: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/>',
    jarvis:
      '<path d="M12 3v3m-7 3h14v11H5zM2 12h3m14 0h3M8 13h1m6 0h1m-7 4h6"/>',
  };
  return paths[id]
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        paths[id] +
        "</svg>"
    : "";
};
const nav = (items: string[][]) =>
  items
    .map(
      ([id, label]) =>
        '<a href="#' +
        id +
        '" ' +
        (page === id ? 'aria-current="page"' : "") +
        ">" +
        navIcon(id) +
        e(label) +
        "</a>",
    )
    .join("");
const vehicle = () => vehicles.find((v) => v.id === active);
const allReadings = () => [
  ...records.odometer_logs,
  ...records.fuel_logs,
  ...records.service_records,
];
const kmNow = () => {
  const row = currentOdometer(allReadings());
  return row ? Number(row.data.odometer) : null;
};
const displayDate = (s: string) =>
  s
    ? new Intl.DateTimeFormat("ro-RO", {
        timeZone: "Europe/Bucharest",
        dateStyle: "medium",
        ...(s.length > 10 ? { timeStyle: "short" as const } : {}),
      }).format(new Date(s.length === 10 ? s + "T12:00:00Z" : s))
    : "Necunoscut";
async function load() {
  await db.open();
  vehicles = await db.records("vehicles").toArray();
  settings = Object.fromEntries(
    (await db.settings.toArray()).map((x) => [x.key, x.value]),
  );
  active = vehicles.some((v) => v.id === settings.activeVehicle)
    ? settings.activeVehicle
    : vehicles.find((v) => !v.archived)?.id || vehicles[0]?.id || "";
  records = Object.fromEntries(
    await Promise.all(
      kinds.map(async (k) => [
        k,
        k === "vehicles"
          ? vehicles
          : active
            ? await db.records(k).where("vehicleId").equals(active).toArray()
            : [],
      ]),
    ),
  );
  attachments = active
    ? await db.attachments.where("vehicleId").equals(active).toArray()
    : [];
  alerts = active ? recommendations(records, settings) : [];
}
function filtered(kind: string) {
  return (records[kind] || [])
    .filter(
      (row) =>
        (showArchived || !row.archived) &&
        (!query ||
          JSON.stringify(row.data)
            .toLocaleLowerCase("ro")
            .includes(query.toLocaleLowerCase("ro"))) &&
        (!dateFrom ||
          (row.data.date || row.data.issueDate || "") >= dateFrom) &&
        (!dateTo || (row.data.date || row.data.issueDate || "") <= dateTo) &&
        (!categoryFilter || row.data.category === categoryFilter),
    )
    .sort((a, b) =>
      (b.data.date || b.updatedAt).localeCompare(a.data.date || a.updatedAt),
    );
}
function stat(label: string, value: string, sub: string) {
  return (
    "<article><span>" +
    e(label) +
    "</span><strong>" +
    e(value) +
    "</strong><small>" +
    e(sub) +
    "</small></article>"
  );
}
function alertCards(list = alerts) {
  return list.length
    ? list
        .map(
          (a) =>
            '<article class="alert-card priority-' +
            a.priority +
            '"><span class="tag">' +
            ["Critic", "Ridicat", "Mediu", "Informativ"][a.priority] +
            "</span><h3>" +
            e(a.title) +
            "</h3><p>" +
            e(a.reason) +
            '</p><a class="text-link" href="#' +
            a.module +
            '">Deschide modulul</a></article>',
        )
        .join("")
    : '<p class="muted">Nu există avertizări pentru datele înregistrate.</p>';
}
let disposeStudio: (() => void) | undefined;
const observationIcon = (index: number) => {
  const paths = [
    '<path d="M9 18h21v20H9zM15 18v-6h10v6m5 5 10-7 4 4-11 13M4 23h5m8-1v11m6-11v11"/>',
    '<path d="M13 18h22v24H13zM18 18v-6h12v6M13 30q5-4 11 0t11 0M24 7V3m-7 5-3-3m17 3 3-3"/>',
    '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="6"/><path d="m35 11 7 4v17l-7 4zM16 14l-2 3m17 17-2 2M14 30l2 3m14-19 3 2"/>',
    '<rect x="6" y="14" width="36" height="27" rx="4"/><path d="M12 14V8h8v6m9 0V8h8v6M13 27h10m-5-5v10m12-5h7"/>',
  ];
  return (
    '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    paths[index] +
    "</svg>"
  );
};
function home() {
  const v = vehicle();
  const service = v
    ? records.service_records
        .slice()
        .sort((a, b) => b.data.date.localeCompare(a.data.date))
    : [];
  const reading = v ? currentOdometer(allReadings()) : null;
  const fuel = v ? consumption(records.fuel_logs) : { average: null };
  const estimate = v
    ? records.fuel_estimates
        .slice()
        .sort(
          (a, b) =>
            b.data.date.localeCompare(a.data.date) ||
            b.createdAt.localeCompare(a.createdAt),
        )[0]
    : undefined;
  const liters =
    estimate && v?.data.tank
      ? (Number(estimate.data.percentage) * Number(v.data.tank)) / 100
      : null;
  const range =
    liters !== null && fuel.average
      ? Math.floor((liters / fuel.average) * 100)
      : null;
  const plans = v
    ? records.maintenance_tasks
        .map((task) => ({
          task,
          status: maintenanceStatus(
            task,
            reading ? Number(reading.data.odometer) : null,
          ),
        }))
        .sort(
          (a, b) =>
            Number(b.status.overdue) - Number(a.status.overdue) ||
            (a.status.days ?? Infinity) - (b.status.days ?? Infinity),
        )
    : [];
  const next = plans[0];
  const due = next
    ? [
        next.status.dueDate ? displayDate(next.status.dueDate) : "",
        next.status.km !== null
          ? next.status.km.toLocaleString("ro-RO") + " km rămași"
          : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : "";
  const maintenance = next
    ? '<h3 class="care-plan-title">' +
      navIcon("service_records") +
      e(titleOf(next.task)) +
      '</h3><p class="muted">' +
      e(
        due ||
          "Completează intervalul și ultima efectuare pentru calculul termenului.",
      ) +
      '</p><div class="care-plan-meta"><span>Cost estimat<strong>' +
      e(
        next.task.data.estimatedCost
          ? money(bani(next.task.data.estimatedCost))
          : "Necunoscut",
      ) +
      "</strong></span><span>Stare<strong>" +
      e(
        next.status.overdue
          ? "Termen depășit"
          : due
            ? "Planificată"
            : "Date incomplete",
      ) +
      '</strong></span></div><a class="care-more" href="#maintenance_tasks">Detalii întreținere →</a>'
    : undefined;
  const history = service.length
    ? '<div class="care-table-wrap"><table class="care-table"><thead><tr><th>Data</th><th>Intervenție</th><th>Atelier</th><th>Cost</th></tr></thead><tbody>' +
      service
        .slice(0, 5)
        .map(
          (row) =>
            "<tr><td>" +
            displayDate(row.data.date) +
            "</td><td>" +
            e(row.data.description) +
            "</td><td>" +
            e(row.data.workshop || "Neînregistrat") +
            "</td><td>" +
            e(
              row.data.partsCost || row.data.laborCost
                ? money(recordCost("service_records", row))
                : "Neînregistrat",
            ) +
            "</td></tr>",
        )
        .join("") +
      "</tbody></table></div>"
    : undefined;
  const observations = ["Ulei motor", "Antigel", "Lichid frână", "Baterie"]
    .map((name, i) => {
      const check = v
        ? records.fluid_checks
            .filter((r) => r.data.fluid === name)
            .sort(
              (a, b) =>
                b.data.date.localeCompare(a.data.date) ||
                b.createdAt.localeCompare(a.createdAt),
            )[0]
        : undefined;
      return (
        '<article><div class="care-part-icon">' +
        observationIcon(i) +
        "</div><h3>" +
        name +
        "</h3><p>" +
        e(check?.data.status || "Necunoscut") +
        "</p><small>" +
        e(check ? displayDate(check.data.date) : "Nicio observație") +
        "</small></article>"
      );
    })
    .join("");
  const setup = !v
    ? '<section class="care-setup"><div><h2>Garajul tău începe aici</h2><p>Adaugă prima mașină. Datele rămân în acest browser; transferul se face prin backup.</p></div>' +
      button("Adaugă vehicul", "add", 'data-kind="vehicles" class="primary"') +
      "</section>"
    : "";
  const total = v
    ? records.expenses
        .filter((x) => x.data.date.startsWith(today().slice(0, 7)))
        .reduce((sum, x) => sum + bani(x.data.amount), 0)
    : 0;
  return photoDashboard({
    title: v ? titleOf(v) : undefined,
    active: !!v,
    warnings: alerts.length,
    range,
    level: estimate?.data.percentage,
    lastService: service[0] ? displayDate(service[0].data.date) : undefined,
    serviceCount: service.length,
    mileage: reading
      ? Number(reading.data.odometer).toLocaleString("ro-RO") + " km"
      : undefined,
    maintenance,
    history,
    observations,
    setup,
    modules: nav(secondary),
    expenses:
      "<article><span>Costuri luna curentă</span><strong>" +
      money(total) +
      "</strong></article>",
    vehicleTabs: vehicles
      .filter((x) => !x.archived)
      .map(
        (x) =>
          '<button type="button" data-action="select" data-id="' +
          x.id +
          '" aria-pressed="' +
          String(x.id === active) +
          '">' +
          navIcon("home") +
          e(titleOf(x)) +
          "</button>",
      )
      .join(""),
  });
}
function listCards(kind: string, rows: Entity[]) {
  if (!rows.length)
    return '<section class="empty panel"><h2>Nicio înregistrare</h2><p class="muted">Adaugă datele cunoscute. Câmpurile necunoscute pot rămâne necompletate.</p></section>';
  return (
    '<div class="record-list">' +
    rows
      .map((row) => {
        let status = "";
        if (kind === "documents" && row.data.expiry)
          status =
            '<p class="tag">' +
            daysUntil(row.data.expiry) +
            " zile până la expirare</p>";
        if (kind === "maintenance_tasks") {
          const s = maintenanceStatus(row, kmNow());
          status =
            '<p class="tag ' +
            (s.overdue ? "danger" : "") +
            '">' +
            e(
              [
                s.km !== null ? s.km + " km rămași" : "",
                s.days !== null ? s.days + " zile rămase" : "",
                s.km === null && s.days === null ? "Interval neconfigurat" : "",
              ]
                .filter(Boolean)
                .join(" · "),
            ) +
            "</p>";
        }
        const fields = definitions[kind].fields
          .filter(
            (f) =>
              row.data[f.key] &&
              f.key !== "notes" &&
              f.key !== "description" &&
              f.key !== "taskId" &&
              f.key !== "setId",
          )
          .map(
            (f) =>
              "<div><dt>" +
              e(f.label) +
              "</dt><dd>" +
              e(
                f.type === "date"
                  ? displayDate(row.data[f.key])
                  : row.data[f.key],
              ) +
              "</dd></div>",
          )
          .join("");
        const files = attachments
          .filter((a) => a.recordId === row.id)
          .map(
            (a) =>
              '<div class="attachment">' +
              button(a.name, "download-attachment", 'data-id="' + a.id + '"') +
              button(
                "Elimină fișier",
                "remove-attachment",
                'data-id="' + a.id + '"',
              ) +
              "</div>",
          )
          .join("");
        const wheels =
          kind === "tire_checks"
            ? '<div class="wheel-grid">' +
              [
                ["FL", "Stânga față"],
                ["FR", "Dreapta față"],
                ["RL", "Stânga spate"],
                ["RR", "Dreapta spate"],
              ]
                .map(
                  ([key, label]) =>
                    '<div class="wheel"><b>' +
                    label +
                    "</b><span>" +
                    e(
                      row.data[key + "Pressure"]
                        ? row.data[key + "Pressure"] + " bar"
                        : "Presiune necunoscută",
                    ) +
                    "</span><small>" +
                    e(
                      row.data[key + "Tread"]
                        ? row.data[key + "Tread"] + " mm"
                        : "Profil necunoscut",
                    ) +
                    "</small></div>",
                )
                .join("") +
              "</div>"
            : "";
        return (
          '<article class="record panel"><div class="record-heading"><div><h2>' +
          e(titleOf(row)) +
          "</h2>" +
          status +
          (row.archived ? '<span class="tag">Arhivat</span>' : "") +
          (row.source
            ? '<span class="tag">Cheltuială legată automat</span>'
            : "") +
          '</div><div class="actions">' +
          (!row.source
            ? button(
                "Editează",
                "edit",
                'data-kind="' + kind + '" data-id="' + row.id + '"',
              )
            : "") +
          (kind === "vehicles"
            ? button(
                row.archived ? "Reactivează" : "Arhivează",
                "archive",
                'data-id="' + row.id + '"',
              ) + button("Selectează", "select", 'data-id="' + row.id + '"')
            : "") +
          (!row.source
            ? button(
                "Șterge",
                "delete",
                'data-kind="' +
                  kind +
                  '" data-id="' +
                  row.id +
                  '" class="danger"',
              )
            : "") +
          "</div></div><dl>" +
          fields +
          "</dl>" +
          wheels +
          (row.data.notes
            ? '<p class="notes">' + e(row.data.notes) + "</p>"
            : "") +
          (["fuel_logs", "service_records"].includes(kind)
            ? '<p class="total">Total: ' + money(recordCost(kind, row)) + "</p>"
            : "") +
          files +
          '<small class="muted">Actualizat ' +
          displayDate(row.updatedAt) +
          "</small></article>"
        );
      })
      .join("") +
    "</div>"
  );
}
function finance() {
  const rows = filtered("expenses");
  const total = rows.reduce((s, x) => s + bani(x.data.amount), 0);
  const readings = allReadings()
    .filter(
      (x) =>
        (!dateFrom || x.data.date >= dateFrom) &&
        (!dateTo || x.data.date <= dateTo),
    )
    .sort(
      (a, b) =>
        a.data.date.localeCompare(b.data.date) ||
        Number(a.data.odometer) - Number(b.data.odometer),
    );
  const distance =
    readings.length > 1
      ? Number(readings.at(-1)!.data.odometer) -
        Number(readings[0].data.odometer)
      : 0;
  const byCategory: Record<string, number> = {};
  const byMonth: Record<string, number> = {};
  for (const row of rows) {
    byCategory[row.data.category] =
      (byCategory[row.data.category] || 0) + bani(row.data.amount);
    const month = row.data.date.slice(0, 7);
    byMonth[month] = (byMonth[month] || 0) + bani(row.data.amount);
  }
  const year = today().slice(0, 4);
  const month = today().slice(0, 7);
  const budget = records.budgets.find((x) => x.data.month === month);
  const monthTotal = records.expenses
    .filter((x) => x.data.date.startsWith(month))
    .reduce((s, x) => s + bani(x.data.amount), 0);
  const bars = (values: Record<string, number>) =>
    Object.entries(values)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(
        ([label, value]) =>
          '<div class="chart-row"><span>' +
          e(label) +
          '</span><meter min="0" max="' +
          Math.max(...Object.values(values), 1) +
          '" value="' +
          value +
          '">' +
          money(value) +
          "</meter><b>" +
          money(value) +
          "</b></div>",
      )
      .join("");
  return (
    '<section class="summary-grid">' +
    stat("Total filtrat", money(total), rows.length + " cheltuieli") +
    stat("Luna curentă", money(monthTotal), month) +
    stat(
      "Anul curent",
      money(
        records.expenses
          .filter((x) => x.data.date.startsWith(year))
          .reduce((s, x) => s + bani(x.data.amount), 0),
      ),
      year,
    ) +
    stat(
      "Cost / km",
      distance > 0
        ? money(
            Math.round(
              rows
                .filter(
                  (x) =>
                    readings.length > 1 &&
                    x.data.date >= readings[0].data.date &&
                    x.data.date <= readings.at(-1)!.data.date,
                )
                .reduce((sum, x) => sum + bani(x.data.amount), 0) / distance,
            ),
          ) + "/km"
        : "Necunoscut",
      distance > 0
        ? distance + " km între citirile perioadei"
        : "Necesită două citiri în perioada selectată",
    ) +
    stat(
      "Buget rămas",
      budget ? money(bani(budget.data.amount) - monthTotal) : "Neconfigurat",
      "Bugetul lunii curente",
    ) +
    '</section><section class="panel"><h2>Cheltuieli pe categorii</h2>' +
    bars(byCategory) +
    "<h2>Evoluție lunară</h2>" +
    bars(byMonth) +
    "</section>"
  );
}
function fuelSummary() {
  const c = consumption(records.fuel_logs);
  return (
    '<section class="summary-grid">' +
    stat(
      "Consum mediu ponderat",
      c.average ? c.average.toFixed(2) + " l/100 km" : "Necunoscut",
      c.intervals.length + " intervale valide",
    ) +
    stat(
      "Cost combustibil",
      money(
        records.fuel_logs.reduce((s, x) => s + recordCost("fuel_logs", x), 0),
      ),
      "Inclus automat în Costuri",
    ) +
    stat("Distanță calculată", c.totalKm + " km", "Intervale plin–plin") +
    stat(
      "Combustibil / km",
      c.totalKm
        ? money(Math.round(c.totalCost / c.totalKm)) + "/km"
        : "Necunoscut",
      "Costul alimentărilor din intervalele valide",
    ) +
    '</section><p class="muted">Consumul folosește doar intervale între două plinuri și include alimentările parțiale intermediare. Primul plin este referința.</p>'
  );
}
function report() {
  const month = settings.reportMonth || today().slice(0, 7);
  const expenses = records.expenses.filter((x) =>
    x.data.date.startsWith(month),
  );
  return (
    '<section class="panel"><h2>Raport lunar · ' +
    e(month) +
    "</h2><p>Cheltuieli înregistrate: <b>" +
    money(expenses.reduce((s, x) => s + bani(x.data.amount), 0)) +
    "</b> · " +
    expenses.length +
    " tranzacții</p><p>Intervenții service: " +
    records.service_records.filter((x) => x.data.date.startsWith(month))
      .length +
    " · Alimentări: " +
    records.fuel_logs.filter((x) => x.data.date.startsWith(month)).length +
    "</p><p>Estimări de întreținere introduse: " +
    money(
      records.maintenance_tasks.reduce(
        (sum, t) => sum + bani(t.data.estimatedCost),
        0,
      ),
    ) +
    '</p><p class="muted">Costurile viitoare sunt necunoscute dacă nu ai introdus o estimare. Recomandările nu reprezintă un diagnostic și nu estimează durata de viață a pieselor.</p>' +
    button("Descarcă raport", "report-download") +
    '</section><section class="detail-grid">' +
    alertCards() +
    "</section>"
  );
}
function settingsPage() {
  return (
    '<section class="panel"><h2>Backup și transfer Windows–iPhone</h2><p>Exportă pe dispozitivul sursă, transferă fișierul prin metoda ta și importă-l pe dispozitivul destinație. Backupul include toate vehiculele și atașamentele; conține date personale.</p><div class="toolbar">' +
    button("Descarcă backup complet", "backup", 'class="primary"') +
    '<label class="file-button">Importă backup<input id="restore-file" type="file" accept="application/json,.json"></label>' +
    button("Solicită stocare persistentă", "persist") +
    '</div><p class="muted">Maxim 5 MB per atașament; import maxim 50 MB. Păstrează copii în afara browserului. Importul cu conflicte se oprește fără modificări.</p></section><section class="panel"><h2>Preferințe și notificări în aplicație</h2><form id="settings-form" class="form-grid">' +
    [
      ["documentDays", "Avertizare acte (zile)", 30],
      ["maintenanceDays", "Avertizare service (zile)", 30],
      ["fluidDays", "Interval inspecție lichide (zile)", 30],
      ["tireDays", "Interval inspecție roți (zile)", 30],
      ["odometerDays", "Interval actualizare kilometraj (zile)", 7],
    ]
      .map(
        ([key, label, defaultValue]) =>
          "<label>" +
          e(label) +
          '<input type="number" name="' +
          key +
          '" min="1" max="3650" required value="' +
          e(settings[String(key)] || defaultValue) +
          '"></label>',
      )
      .join("") +
    '<label>Prag personal de consum (l/100 km; opțional)<input type="number" name="fuelLimit" min="0.1" max="100" step="0.1" value="' +
    e(settings.fuelLimit || "") +
    '"></label><label>Luna raportului<input type="month" name="reportMonth" value="' +
    e(settings.reportMonth || today().slice(0, 7)) +
    '" required></label><div class="full"><button class="primary" type="submit">Salvează preferințele</button></div></form><p class="muted">Avertizările se recalculează când aplicația este deschisă. Fără server de push, nu promitem notificări în fundal pe iPhone sau Windows.</p></section><section class="panel"><h2>Instalare și confidențialitate</h2><p>Pe iPhone: Safari → Partajare → Adaugă pe ecranul principal. Pe Windows: folosește opțiunea de instalare din browser. După prima încărcare completă, aplicația poate fi folosită offline.</p><p>Fără cont, sincronizare automată, telemetrie sau API AI. Oricine folosește același profil de browser poate accesa datele locale.</p>' +
    button("Verifică spațiul disponibil", "storage") +
    "</section>"
  );
}
function content() {
  if (page === "home") return home();
  if (page === "color_studio") return studioMarkup();
  if (page === "settings") return settingsPage();
  if (!active && page !== "vehicles")
    return '<section class="empty panel"><h2>Adaugă mai întâi un vehicul</h2><a class="text-link" href="#vehicles">Deschide garajul</a></section>';
  if (page === "jarvis") return report();
  if (!definitions[page]) return home();
  return (
    '<div class="toolbar">' +
    button(
      "Adaugă " + definitions[page].singular.toLocaleLowerCase("ro"),
      "add",
      'data-kind="' + page + '" class="primary"',
    ) +
    (page === "vehicles"
      ? button(
          showArchived ? "Ascunde arhivate" : "Arată arhivate",
          "toggle-archived",
        )
      : "") +
    (page === "expenses" ? button("Export CSV filtrat", "csv") : "") +
    '</div><div class="filters"><label>Caută<input id="search" type="search" value="' +
    e(query) +
    '" placeholder="Caută în înregistrări"></label>' +
    (page !== "vehicles"
      ? '<label>De la<input type="date" id="date-from" value="' +
        dateFrom +
        '"></label><label>Până la<input type="date" id="date-to" value="' +
        dateTo +
        '"></label>'
      : "") +
    (page === "expenses"
      ? '<label>Categorie<select id="category-filter"><option value="">Toate categoriile</option>' +
        [...new Set(records.expenses.map((x) => x.data.category))]
          .map(
            (c) =>
              "<option " +
              (c === categoryFilter ? "selected" : "") +
              ">" +
              e(c) +
              "</option>",
          )
          .join("") +
        "</select></label>"
      : "") +
    "</div>" +
    (page === "expenses"
      ? finance()
      : page === "fuel_logs"
        ? fuelSummary()
        : "") +
    (page === "documents"
      ? '<p class="official-links">Verificări oficiale: <a href="https://www.aida.info.ro/" target="_blank" rel="noopener noreferrer">RCA · AIDA</a> · <a href="https://prog.rarom.ro/rarpol/" target="_blank" rel="noopener noreferrer">ITP · RAR</a> · <a href="https://portal.etoll.ro/web/guest/verificare-rovinieta" target="_blank" rel="noopener noreferrer">Rovinietă</a></p>'
      : "") +
    listCards(page, filtered(page))
  );
}
async function render() {
  if (loading) return;
  loading = true;
  try {
    await load();
    page = location.hash.slice(1) || "home";
    if (![...modules, ...secondary].some(([key]) => key === page))
      page = "home";
    const label = [...modules, ...secondary].find(([key]) => key === page)![1];
    document.title = label + " · JARVIS Auto";
    app.classList.toggle("vehicle-home", page === "home");
    disposeStudio?.();
    disposeStudio = undefined;
    app.innerHTML =
      '<aside class="sidebar"><a href="#home" class="brand"><span class="brand-icon">J</span><span>JARVIS <b>AUTO</b><small>OBSIDIAN EDITION</small></span></a><p class="nav-label">SPAȚIUL TĂU AUTO</p><nav class="desktop-nav" aria-label="Navigare principală">' +
      nav(modules) +
      '</nav><div class="sidebar-foot">Date locale · v1.6.0<small>Fără cont. Backup manual.</small></div></aside><div class="workspace"><header><label class="vehicle-select">Vehicul activ<select id="active-vehicle"><option value="">Selectează vehicul</option>' +
      vehicles
        .map(
          (v) =>
            '<option value="' +
            v.id +
            '" ' +
            (v.id === active ? "selected" : "") +
            ">" +
            e(titleOf(v) + (v.archived ? " (arhivat)" : "")) +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      button(
        "Notificări (" + alerts.length + ")",
        "notifications",
        'aria-expanded="false" aria-controls="notifications-panel"',
      ) +
      '</header><aside id="notifications-panel" class="notification-panel" hidden><h2>Notificări în aplicație</h2>' +
      alertCards() +
      '</aside><main id="main" tabindex="-1"><div class="page-heading"><div><p class="eyebrow">JARVIS AUTO / ' +
      e(vehicle() ? titleOf(vehicle()!) : "GARAJ PERSONAL") +
      "</p><h1>" +
      e(label) +
      '</h1><p class="muted">Date introduse manual · ' +
      (navigator.onLine ? "Salvare locală" : "Mod offline") +
      '</p></div><span class="phase-label">Obsidian · v1.6.0</span></div><nav class="secondary-nav" aria-label="Module suplimentare">' +
      nav(secondary) +
      "</nav>" +
      content() +
      '<footer>Observații manuale și estimări etichetate. Fără telemetrie.<span>Salvare în acest browser · Europe/Bucharest</span></footer></main><nav class="mobile-nav" aria-label="Navigare mobilă">' +
      nav(modules) +
      "</nav></div>";
    bind();
    if (page === "color_studio") {
      const key = active || "preview";
      disposeStudio = mountStudio(
        app.querySelector<HTMLElement>(".car-studio")!,
        {
          color: settings["colorStudioPaint:" + key],
          finish: settings["colorStudioFinish:" + key],
          onChange: (hex, finish) =>
            db.settings.bulkPut([
              { key: "colorStudioPaint:" + key, value: hex },
              { key: "colorStudioFinish:" + key, value: finish },
            ]),
        },
      );
    }
    const studio = app.querySelector<HTMLElement>(".photo-dashboard");
    if (studio) {
      const key = active || "preview";
      disposeStudio = mountPhotoDashboard(studio.parentElement!, {
        color: settings["galleryPaint:" + key],
        palette: settings["galleryPalette:" + key],
        onChange: (hex, palette) =>
          db.settings.bulkPut([
            { key: "galleryPaint:" + key, value: hex },
            { key: "galleryPalette:" + key, value: JSON.stringify(palette) },
          ]),
      });
    }
  } catch (error) {
    app.textContent =
      "Aplicația nu poate accesa datele locale. Verifică permisiunile browserului și spațiul disponibil; reîncarcă pagina. Nu șterge datele site-ului fără backup.";
    reportError(error);
  } finally {
    loading = false;
  }
}
function dynamicField(field: Field) {
  if (field.key === "taskId")
    return { ...field, options: records.maintenance_tasks.map((x) => x.id) };
  if (field.key === "setId")
    return { ...field, options: records.tire_sets.map((x) => x.id) };
  return field;
}
function fieldHTML(field: Field, value: string) {
  const f = dynamicField(field);
  const common =
    'name="' +
    f.key +
    '" ' +
    (f.required ? "required " : "") +
    (f.min !== undefined ? 'min="' + f.min + '" ' : "") +
    (f.max !== undefined ? 'max="' + f.max + '" ' : "");
  let input: string;
  if (f.type === "select")
    input =
      "<select " +
      common +
      '><option value="">Selectează</option>' +
      f
        .options!.map((option) => {
          const linked = (
            f.key === "taskId"
              ? records.maintenance_tasks
              : f.key === "setId"
                ? records.tire_sets
                : []
          ).find((x) => x.id === option);
          return (
            '<option value="' +
            e(option) +
            '" ' +
            (option === value ? "selected" : "") +
            ">" +
            e(linked ? titleOf(linked) : option) +
            "</option>"
          );
        })
        .join("") +
      "</select>";
  else if (f.type === "textarea")
    input =
      "<textarea " +
      common +
      ' rows="3" maxlength="10000">' +
      e(value) +
      "</textarea>";
  else
    input =
      "<input " +
      common +
      'type="' +
      (f.type || "text") +
      '" ' +
      (f.type === "number" ? 'step="any" inputmode="decimal" ' : "") +
      'value="' +
      e(value) +
      '" maxlength="10000" ' +
      (f.key === "fluid"
        ? 'list="fluids"'
        : f.key === "category"
          ? 'list="categories"'
          : "") +
      ">";
  return (
    '<label class="' +
    (f.type === "textarea" ? "full" : "") +
    '">' +
    e(f.label) +
    input +
    "</label>"
  );
}
function openForm(kind: string, row?: Entity) {
  const dialog = document.createElement("dialog");
  dialog.className = "editor";
  dialog.setAttribute("aria-labelledby", "editor-title");
  const defaults: Record<string, string> = {
    date: today(),
    full: "Da",
    status: "Necunoscut",
    installed: "Nu",
  };
  dialog.innerHTML =
    '<form id="record-form"><div class="dialog-heading"><h2 id="editor-title">' +
    e(
      row
        ? "Editează " + definitions[kind].singular
        : "Adaugă " + definitions[kind].singular,
    ) +
    '</h2><button type="button" id="close-dialog" aria-label="Închide formularul">Închide</button></div><div class="form-grid">' +
    definitions[kind].fields
      .map((f) => fieldHTML(f, row?.data[f.key] ?? defaults[f.key] ?? ""))
      .join("") +
    '<label class="full">Atașamente private locale (PDF, JPG, PNG; max. 5 MB / fișier)<input type="file" name="files" multiple accept="application/pdf,image/jpeg,image/png"></label>' +
    (kind === "service_records"
      ? '<label class="full checkbox"><input type="checkbox" name="confirmTask"> Confirm actualizarea operațiunii de întreținere selectate cu data și kilometrajul acestei intervenții.</label>'
      : "") +
    '</div><p id="form-error" role="alert" class="form-error"></p><div class="dialog-actions"><button class="primary" type="submit">Salvează</button><button type="button" id="cancel-dialog">Anulează</button></div><datalist id="fluids">' +
    ["Ulei motor", "Antigel", "Lichid frână", "Lichid parbriz", "Baterie"]
      .map((x) => "<option>" + x + "</option>")
      .join("") +
    '</datalist><datalist id="categories">' +
    [...categories, ...records.expense_categories.map((x) => x.data.name)]
      .map((x) => "<option>" + e(x) + "</option>")
      .join("") +
    "</datalist></form>";
  if (kind === "vehicles" && !row) {
    const preset = document.createElement("button");
    preset.type = "button";
    preset.textContent = "Completează Golf VI (opțional)";
    preset.addEventListener("click", () => {
      const values = {
        brand: "Volkswagen",
        model: "Golf",
        generation: "VI",
        year: "2012",
        engine: "1.6 TDI",
        hp: "105",
        fuel: "Diesel",
        transmission: "Manuală",
        notes:
          "Referință istorică: aproximativ 195.000 km în iulie 2026. Nu reprezintă kilometrajul actual.",
      };
      for (const [key, value] of Object.entries(values)) {
        const input = dialog.querySelector<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >('[name="' + key + '"]');
        if (input && !input.value) input.value = value;
      }
    });
    dialog.querySelector(".dialog-heading")!.after(preset);
  }
  document.body.append(dialog);
  const close = () => {
    dialog.close();
    dialog.remove();
  };
  dialog.querySelector("#close-dialog")!.addEventListener("click", close);
  dialog.querySelector("#cancel-dialog")!.addEventListener("click", close);
  dialog.addEventListener("cancel", () => dialog.remove());
  dialog.querySelector("form")!.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const form = ev.currentTarget as HTMLFormElement;
    const submit = form.querySelector<HTMLButtonElement>("[type=submit]")!;
    submit.disabled = true;
    const values = Object.fromEntries(
      [...new FormData(form).entries()]
        .filter(([key]) => key !== "files" && key !== "confirmTask")
        .map(([key, value]) => [key, String(value)]),
    );
    try {
      const files = Array.from(
        form.querySelector<HTMLInputElement>("[name=files]")!.files || [],
      );
      const saved = await save(
        kind,
        values,
        active,
        row,
        files,
        new FormData(form).get("confirmTask") === "on",
      );
      if (kind === "vehicles" && !row)
        await db.settings.put({ key: "activeVehicle", value: saved.id });
      close();
      await render();
      toast("Salvat local.");
    } catch (error) {
      form.querySelector("#form-error")!.textContent =
        error instanceof Error ? error.message : "Salvarea a eșuat.";
      submit.disabled = false;
    }
  });
  dialog.showModal();
}
async function action(target: HTMLElement) {
  const name = target.dataset.action;
  const kind = target.dataset.kind || page;
  const row = (records[kind] || []).find((x) => x.id === target.dataset.id);
  if (name === "add") {
    if (kind !== "vehicles" && !active) throw Error("Adaugă un vehicul.");
    openForm(kind);
  } else if (name === "edit" && row) openForm(kind, row);
  else if (name === "delete" && row) {
    if (
      confirm(
        kind === "vehicles"
          ? "Ștergi vehiculul și TOATE datele și fișierele lui? Exportă mai întâi un backup."
          : "Ștergi definitiv înregistrarea și atașamentele ei?",
      )
    ) {
      await remove(kind, row);
      await render();
      toast("Înregistrare ștearsă.");
    }
  } else if (name === "archive") {
    const v = vehicles.find((x) => x.id === target.dataset.id)!;
    await db.transaction("rw", db.records("vehicles"), async () => {
      const latest = await db.records("vehicles").get(v.id);
      if (latest?.revision !== v.revision)
        throw Error("Vehicul modificat în altă filă.");
      await db.records("vehicles").put({
        ...v,
        archived: !v.archived,
        revision: v.revision + 1,
        updatedAt: new Date().toISOString(),
      });
    });
    await render();
  } else if (name === "select") {
    await db.settings.put({ key: "activeVehicle", value: target.dataset.id! });
    location.hash = "home";
    await render();
  } else if (name === "toggle-archived") {
    showArchived = !showArchived;
    await render();
  } else if (name === "notifications") {
    const panel = document.querySelector<HTMLElement>("#notifications-panel")!;
    panel.hidden = !panel.hidden;
    target.setAttribute("aria-expanded", String(!panel.hidden));
  } else if (name === "backup") {
    download("jarvis-auto-" + today() + ".backup.json", await exportBackup());
    await db.settings.put({
      key: "lastBackup",
      value: new Date().toISOString(),
    });
    toast("Backup descărcat. Verifică fișierul înainte de transfer.");
  } else if (name === "csv") {
    download(
      "cheltuieli-" + today() + ".csv",
      exportCSV(filtered("expenses")),
      "text/csv;charset=utf-8",
    );
  } else if (name === "download-attachment") {
    const a = attachments.find((a) => a.id === target.dataset.id)!;
    const blob = await (await fetch(a.data)).blob();
    download(a.name, blob);
  } else if (name === "remove-attachment") {
    if (confirm("Elimini definitiv acest fișier?")) {
      await db.attachments.delete(target.dataset.id!);
      await render();
    }
  } else if (name === "persist") {
    const ok = await navigator.storage?.persist?.();
    toast(
      ok
        ? "Stocare persistentă acordată. Păstrează totuși backupuri."
        : "Browserul nu a acordat stocare persistentă. Exportă regulat backupuri.",
    );
  } else if (name === "storage") {
    const estimate = await navigator.storage?.estimate?.();
    toast(
      "Folosit: " +
        ((estimate?.usage || 0) / 1024 / 1024).toFixed(1) +
        " MB / cotă estimată " +
        ((estimate?.quota || 0) / 1024 / 1024).toFixed(0) +
        " MB.",
    );
  } else if (name === "report-download") {
    download(
      "raport-" + (settings.reportMonth || today().slice(0, 7)) + ".txt",
      document.querySelector("main")!.innerText,
      "text/plain;charset=utf-8",
    );
  }
}
function bind() {
  document
    .querySelector<HTMLFormElement>("#dashboard-search")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      dashboardQuery =
        document.querySelector<HTMLInputElement>("#dashboard-query")!.value;
      location.hash = "service_records";
    });
  document.querySelectorAll<HTMLElement>("[data-action]").forEach((el) =>
    el.addEventListener("click", () => {
      void action(el).catch(reportError);
    }),
  );
  document
    .querySelector<HTMLSelectElement>("#active-vehicle")
    ?.addEventListener("change", (ev) => {
      void (async () => {
        const value = (ev.target as HTMLSelectElement).value;
        if (!value) return;
        await db.settings.put({ key: "activeVehicle", value });
        query = "";
        dateFrom = "";
        dateTo = "";
        categoryFilter = "";
        await render();
      })().catch(reportError);
    });
  for (const [id, set] of [
    ["search", (s: string) => (query = s)],
    ["date-from", (s: string) => (dateFrom = s)],
    ["date-to", (s: string) => (dateTo = s)],
    ["category-filter", (s: string) => (categoryFilter = s)],
  ] as const) {
    document.getElementById(id)?.addEventListener("change", (ev) => {
      set((ev.target as HTMLInputElement).value);
      void render();
    });
  }
  document.querySelector("#settings-form")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const form = ev.target as HTMLFormElement;
    void db.settings
      .bulkPut(
        [...new FormData(form).entries()].map(([key, value]) => ({
          key,
          value: String(value),
        })),
      )
      .then(() => render())
      .then(() => toast("Preferințe salvate."))
      .catch(reportError);
  });
  document.querySelector("#restore-file")?.addEventListener("change", (ev) => {
    void (async () => {
      const input = ev.target as HTMLInputElement;
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > 50 * 1024 * 1024) throw Error("Backup prea mare.");
      const backup = parseBackup(await file.text());
      const mode = await restoreChoice(
        backup.records.vehicles.length,
        backup.attachments.length,
        backup.exportedAt,
      );
      if (mode === "cancel") return;
      const replace = mode === "replace";
      if (replace) {
        download(
          "jarvis-auto-inainte-restaurare-" + today() + ".backup.json",
          await exportBackup(),
        );
        if (
          !confirm(
            "Am pregătit backupul datelor actuale. Confirmi înlocuirea completă?",
          )
        )
          return;
      }
      await restore(backup, replace);
      await render();
      toast("Restaurare finalizată.");
    })().catch(reportError);
  });
}
window.addEventListener("hashchange", () => {
  query = dashboardQuery;
  dashboardQuery = "";
  dateFrom = "";
  dateTo = "";
  categoryFilter = "";
  void render().then(() =>
    document.querySelector<HTMLElement>("#main")?.focus(),
  );
});
window.addEventListener("online", () => void render());
window.addEventListener("offline", () => void render());
window.addEventListener("focus", () => {
  if (!document.querySelector("dialog")) void render();
});
document.addEventListener("visibilitychange", () => {
  if (
    document.visibilityState === "visible" &&
    !document.querySelector("dialog")
  )
    void render();
});
const updateSW = registerSW({
  onNeedRefresh() {
    if (
      confirm(
        "O versiune nouă este disponibilă. Salvează formularele înainte de reîncărcare. Actualizezi acum?",
      )
    )
      void updateSW(true);
  },
  onOfflineReady() {
    toast("Aplicația este pregătită pentru utilizare offline.", false, true);
  },
  onRegisterError(error) {
    console.warn("Offline registration failed", error);
  },
});
void render();

function restoreChoice(
  vehicles: number,
  files: number,
  exportedAt: string,
): Promise<"merge" | "replace" | "cancel"> {
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className = "editor";
    dialog.setAttribute("aria-labelledby", "restore-title");
    dialog.innerHTML =
      '<h2 id="restore-title">Revizuiește backupul</h2><p>' +
      vehicles +
      " vehicule · " +
      files +
      " fișiere · exportat " +
      e(displayDate(exportedAt)) +
      '</p><p>Combinarea păstrează datele existente și oprește importul la conflicte. Înlocuirea elimină toate datele locale după backup și confirmare.</p><div class="toolbar"><button data-mode="merge" class="primary">Combină</button><button data-mode="replace" class="danger">Înlocuiește</button><button data-mode="cancel">Anulează</button></div>';
    const finish = (mode: "merge" | "replace" | "cancel") => {
      dialog.close();
      dialog.remove();
      resolve(mode);
    };
    for (const button of dialog.querySelectorAll<HTMLButtonElement>(
      "[data-mode]",
    ))
      button.addEventListener("click", () =>
        finish(button.dataset.mode as "merge" | "replace" | "cancel"),
      );
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish("cancel");
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}
document.querySelector(".skip")?.addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector<HTMLElement>("#main")?.focus();
  document.querySelector("#main")?.scrollIntoView();
});

async function exportBackup() {
  const text = JSON.stringify(await snapshot(), null, 2);
  if (new Blob([text]).size > 50 * 1024 * 1024)
    throw Error(
      "Backupul depășește limita de 50 MB. Descarcă atașamentele separat înainte să reduci datele stocate.",
    );
  return text;
}
let lastCalendarDate = today();
setInterval(() => {
  if (today() !== lastCalendarDate && !document.querySelector("dialog")) {
    lastCalendarDate = today();
    void render();
  }
}, 60000);

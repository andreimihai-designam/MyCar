import { photoViews } from "./photo-views";
const icon = (path: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const bell = icon(
  '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
);
const search = icon('<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>');
const calendar = icon(
  '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18"/>',
);
const tool = icon(
  '<path d="m14 4 3 3-4 4 3 3 4-4 1 4-4 4-4-1-8 5-3-3 7-8-1-4z"/>',
);
const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export function photoDashboard(options: {
  title?: string;
  active?: boolean;
  warnings?: number;
  vehicleTabs?: string;
  lastService?: string;
  serviceCount?: number;
  mileage?: string;
  range?: number | null;
  level?: string;
  maintenance?: string;
  history?: string;
  observations?: string;
  expenses?: string;
  modules?: string;
  setup?: string;
}) {
  const title = escape(options.title || "Volkswagen Golf VI");
  return `<div class="care-dashboard"><div class="care-topbar"><form id="dashboard-search" role="search"><label class="care-search">${search}<span class="sr-only">Caută în istoricul de service</span><input id="dashboard-query" type="search" placeholder="Caută lucrări, ateliere…" aria-label="Caută în istoricul de service"><button type="submit" aria-label="Caută în service">Caută</button></label></form><div class="care-top-actions"><button type="button" class="care-bell" data-action="notifications" aria-label="Notificări (${options.warnings || 0})" aria-expanded="false" aria-controls="notifications-panel">${bell}</button>${options.active ? '<button class="primary" data-action="add" data-kind="service_records">Adaugă service</button>' : '<a class="primary care-link" href="#vehicles">Deschide garajul</a>'}</div></div><section class="photo-dashboard care-vehicle" aria-label="Vehicul și fotografii reale"><div class="care-vehicle-main"><div class="care-vehicle-heading"><div><p class="eyebrow">GARAJUL TĂU</p><h2>${title}</h2></div><span class="care-status">${options.active ? "Vehicul activ" : "Previzualizare foto"}</span></div><div class="care-vehicle-tabs">${options.vehicleTabs || '<span class="care-preview-chip">Golf VI · fotografii de referință</span>'}</div><div class="care-gallery"><div class="photo-orbit" tabindex="0" role="group" aria-roledescription="galerie" aria-label="Fotografii Golf VI. Alege fotografia sau folosește săgețile." data-view="left">${photoViews.map((v, i) => `<img src="${import.meta.env.BASE_URL}car-views/${v.file}.png" alt="Golf VI fotografiat: ${v.label}. Plăcuță acoperită." width="1200" height="600" draggable="false" ${i ? "hidden" : 'fetchpriority="high"'} data-photo="${v.file}">`).join("")}<button type="button" class="photo-prev" aria-label="Fotografia anterioară">‹</button><button type="button" class="photo-next" aria-label="Fotografia următoare">›</button></div><div class="care-gallery-footer"><span class="photo-caption" aria-live="polite">Lateral stânga · 1 / 4</span><a href="#vehicles" class="care-outline">Informații vehicul ↗</a></div><div class="photo-positions care-thumbnails" aria-label="Alege fotografia">${photoViews.map((v, i) => `<button type="button" data-photo-index="${i}" aria-label="${v.label}" aria-pressed="${i === 0}"><img src="${import.meta.env.BASE_URL}car-views/${v.file}.png" alt="" width="120" height="60"><span>${v.label}</span></button>`).join("")}</div><p class="care-photo-note">Fotografii reale Golf VI · număr protejat</p></div></div><aside class="care-service-overview" aria-label="Rezumat service"><div class="care-mini-stats"><article><span>${calendar} Ultimul service</span><strong>${escape(options.lastService || "—")}</strong><small>Dată înregistrată</small></article><article><span>${tool} Intervenții</span><strong>${options.serviceCount || 0}</strong><small>În istoricul local</small></article></div><article class="care-next-service"><p class="eyebrow">${calendar} ÎNTREȚINERE PLANIFICATĂ</p>${options.maintenance || '<h3>Nicio operațiune planificată</h3><p class="muted">Adaugă intervalele confirmate ale mașinii tale.</p><a class="care-outline" href="#maintenance_tasks">Planifică întreținerea ↗</a>'}</article><div class="care-reading-row"><span>Kilometraj înregistrat<strong>${escape(options.mileage || "Necunoscut")}</strong></span><a href="#odometer_logs" aria-label="Deschide kilometrajul">↗</a></div></aside></section>${options.setup || ""}<div class="care-lower-grid"><section class="care-panel care-history"><div class="care-section-heading"><h2>Istoric service</h2>${options.active ? '<button data-action="add" data-kind="service_records" class="primary">Înregistrează intervenție</button>' : '<a class="text-link" href="#service_records">Vezi istoricul ↗</a>'}</div>${options.history || '<div class="care-empty"><span>—</span><p>Nicio intervenție înregistrată</p><small>Istoricul apare după ce salvezi primul service.</small></div>'}<a class="care-more" href="#service_records">Toate intervențiile →</a></section><section class="care-panel care-observations"><div class="care-section-heading"><h2>Observații vehicul</h2><a href="#fluid_checks" class="text-link">Actualizează ↗</a></div><div class="care-health-grid">${options.observations || ""}</div><p class="care-photo-note">Observații manuale · fără diagnostic automat</p></section></div><section class="care-panel care-summary"><div class="care-section-heading"><h2>Situația mașinii</h2><span class="care-status">Date locale</span></div><div class="care-summary-grid"><article><span>Autonomie estimată</span><strong>${options.range == null ? "Necunoscut" : options.range + " km"}</strong></article><article><span>Nivel combustibil estimat</span><strong>${options.level ? escape(options.level) + "%" : "Necunoscut"}</strong></article><article><span>Avertizări</span><strong>${options.warnings || 0}</strong></article>${options.expenses || ""}</div></section><details class="care-modules"><summary>Toate modulele aplicației</summary><nav aria-label="Toate modulele">${options.modules || ""}</nav></details></div>`;
}
export function mountPhotoDashboard(root: HTMLElement) {
  const orbit = root.querySelector<HTMLElement>(".photo-orbit")!;
  const controller = new AbortController();
  const signal = controller.signal;
  let index = 0;
  function show(next: number) {
    index = (next + photoViews.length) % photoViews.length;
    orbit.dataset.view = photoViews[index].file;
    root
      .querySelectorAll<HTMLImageElement>("[data-photo]")
      .forEach((img, i) => {
        img.hidden = i !== index;
      });
    root
      .querySelectorAll("[data-photo-index]")
      .forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === index)),
      );
    root.querySelector(".photo-caption")!.textContent =
      `${photoViews[index].label} · ${index + 1} / 4`;
  }
  root
    .querySelector(".photo-prev")!
    .addEventListener("click", () => show(index - 1), { signal });
  root
    .querySelector(".photo-next")!
    .addEventListener("click", () => show(index + 1), { signal });
  root
    .querySelectorAll<HTMLElement>("[data-photo-index]")
    .forEach((b) =>
      b.addEventListener("click", () => show(Number(b.dataset.photoIndex)), {
        signal,
      }),
    );
  orbit.addEventListener(
    "keydown",
    (e) => {
      if (e.target !== orbit) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        show(index + (e.key === "ArrowRight" ? 1 : -1));
      }
      if (e.key === "Home") {
        e.preventDefault();
        show(0);
      }
    },
    { signal },
  );
  return () => controller.abort();
}

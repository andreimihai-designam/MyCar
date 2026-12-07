import { photoGeometry } from "./photo-geometry";
import { validHex, hsvToHex } from "./color";
import { createGalleryPainter } from "./gallery-paint";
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
  return `<div class="care-dashboard"><div class="care-topbar"><form id="dashboard-search" role="search"><label class="care-search">${search}<span class="sr-only">Caută în istoricul de service</span><input id="dashboard-query" type="search" placeholder="Caută lucrări, ateliere…" aria-label="Caută în istoricul de service"><button type="submit" aria-label="Caută în service">Caută</button></label></form><div class="care-top-actions"><button type="button" class="care-bell" data-action="notifications" aria-label="Notificări (${options.warnings || 0})" aria-expanded="false" aria-controls="notifications-panel">${bell}</button>${options.active ? '<button class="primary" data-action="add" data-kind="service_records">Adaugă service</button>' : '<a class="primary care-link" href="#vehicles">Deschide garajul</a>'}</div></div><section class="photo-dashboard care-vehicle" aria-label="Vehicul și fotografii reale"><div class="care-vehicle-main"><div class="care-vehicle-heading"><div><p class="eyebrow">GARAJUL TĂU</p><h2>${title}</h2></div><span class="care-status">${options.active ? "Vehicul activ" : "Previzualizare foto"}</span></div><div class="care-vehicle-tabs">${options.vehicleTabs || '<span class="care-preview-chip">Golf VI · fotografii de referință</span>'}</div><div class="care-gallery"><div class="photo-orbit" tabindex="0" role="group" aria-roledescription="galerie" aria-label="Fotografii Golf VI. Alege fotografia sau folosește săgețile." data-view="quarter">${photoViews.map((v, i) => `<div class="gallery-frame" data-frame="${v.file}" data-active="${i === 0}" aria-hidden="${i !== 0}"><img src="${import.meta.env.BASE_URL}car-views/${v.file}.png" alt="Golf VI fotografiat: ${v.label}. Plăcuță acoperită." width="${photoGeometry[v.file].width}" height="${photoGeometry[v.file].height}" draggable="false" ${i ? "" : 'fetchpriority="high"'} data-photo="${v.file}"></div>`).join("")}<button type="button" class="photo-prev" aria-label="Fotografia anterioară">‹</button><button type="button" class="photo-next" aria-label="Fotografia următoare">›</button></div><details class="gallery-palette"><summary><span class="palette-preview" aria-hidden="true"></span>Culoare</summary><div class="palette-popover"><div class="palette-title"><strong>Culoare caroserie</strong><input type="color" id="gallery-color" value="#111318" aria-label="Alege culoarea caroseriei"></div><div class="gallery-swatches" aria-label="Paletă de culori"></div><div class="palette-buttons"><button type="button" class="palette-generate">Generează paletă</button><button type="button" class="palette-reset">Original</button></div><p class="palette-status" role="status">Previzualizare orientativă · salvată local</p></div></details><div class="care-gallery-footer"><span class="photo-caption" aria-live="polite">Față · perspectivă · 1 / 5</span><a href="#vehicles" class="care-outline">Informații vehicul ↗</a></div><div class="photo-positions care-thumbnails" aria-label="Alege fotografia">${photoViews.map((v, i) => `<button type="button" data-photo-index="${i}" aria-label="${v.label}" aria-pressed="${i === 0}"><img src="${import.meta.env.BASE_URL}car-views/${v.file}.png" alt="" width="120" height="60"><span>${v.label}</span></button>`).join("")}</div><p class="care-photo-note">Fotografii reale Golf VI · număr protejat</p></div></div><aside class="care-service-overview" aria-label="Rezumat service"><div class="care-mini-stats"><article><span>${calendar} Ultimul service</span><strong>${escape(options.lastService || "—")}</strong><small>Dată înregistrată</small></article><article><span>${tool} Intervenții</span><strong>${options.serviceCount || 0}</strong><small>În istoricul local</small></article></div><article class="care-next-service"><p class="eyebrow">${calendar} ÎNTREȚINERE PLANIFICATĂ</p>${options.maintenance || '<h3>Nicio operațiune planificată</h3><p class="muted">Adaugă intervalele confirmate ale mașinii tale.</p><a class="care-outline" href="#maintenance_tasks">Planifică întreținerea ↗</a>'}</article><div class="care-reading-row"><span>Kilometraj înregistrat<strong>${escape(options.mileage || "Necunoscut")}</strong></span><a href="#odometer_logs" aria-label="Deschide kilometrajul">↗</a></div></aside></section>${options.setup || ""}<div class="care-lower-grid"><section class="care-panel care-history"><div class="care-section-heading"><h2>Istoric service</h2>${options.active ? '<button data-action="add" data-kind="service_records" class="primary">Înregistrează intervenție</button>' : '<a class="text-link" href="#service_records">Vezi istoricul ↗</a>'}</div>${options.history || '<div class="care-empty"><span>—</span><p>Nicio intervenție înregistrată</p><small>Istoricul apare după ce salvezi primul service.</small></div>'}<a class="care-more" href="#service_records">Toate intervențiile →</a></section><section class="care-panel care-observations"><div class="care-section-heading"><h2>Observații vehicul</h2><a href="#fluid_checks" class="text-link">Actualizează ↗</a></div><div class="care-health-grid">${options.observations || ""}</div><p class="care-photo-note">Observații manuale · fără diagnostic automat</p></section></div><section class="care-panel care-summary"><div class="care-section-heading"><h2>Situația mașinii</h2><span class="care-status">Date locale</span></div><div class="care-summary-grid"><article><span>Autonomie estimată</span><strong>${options.range == null ? "Necunoscut" : options.range + " km"}</strong></article><article><span>Nivel combustibil estimat</span><strong>${options.level ? escape(options.level) + "%" : "Necunoscut"}</strong></article><article><span>Avertizări</span><strong>${options.warnings || 0}</strong></article>${options.expenses || ""}</div></section><details class="care-modules"><summary>Toate modulele aplicației</summary><nav aria-label="Toate modulele">${options.modules || ""}</nav></details></div>`;
}
export function mountPhotoDashboard(
  root: HTMLElement,
  options: {
    color?: string;
    palette?: string;
    onChange: (hex: string, palette: string[]) => Promise<unknown>;
  },
) {
  const orbit = root.querySelector<HTMLElement>(".photo-orbit")!;
  const controller = new AbortController();
  const signal = controller.signal;
  const painter = createGalleryPainter(root);
  const details = root.querySelector<HTMLDetailsElement>(".gallery-palette")!;
  const native = root.querySelector<HTMLInputElement>("#gallery-color")!;
  const status = root.querySelector<HTMLElement>(".palette-status")!;
  const swatches = root.querySelector<HTMLElement>(".gallery-swatches")!;
  let color = validHex(options.color || "")
    ? options.color!.toUpperCase()
    : "#111318";
  let palette = [
    "#111318",
    "#E6E7E8",
    "#C72B36",
    "#245B98",
    "#236657",
    "#BA8742",
  ];
  try {
    const parsed = JSON.parse(options.palette || "null");
    if (
      Array.isArray(parsed) &&
      parsed.length === 6 &&
      parsed.every((v) => typeof v === "string" && validHex(v))
    )
      palette = parsed;
  } catch {
    /* Use the default palette for invalid saved settings. */
  }
  let index = 0,
    request = 0,
    disposed = false,
    saveTimer: ReturnType<typeof setTimeout> | undefined;
  function saveSelection() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = undefined;
      void options
        .onChange(color, [...palette])
        .then(() => {
          if (!disposed) status.textContent = "Nuanță simulată · salvată local";
        })
        .catch(() => {
          if (!disposed)
            status.textContent = "Salvarea nu a reușit. Încearcă din nou.";
        });
    }, 220);
  }
  function renderPalette() {
    const existing = [
      ...swatches.querySelectorAll<HTMLButtonElement>("button"),
    ];
    if (
      existing.length === palette.length &&
      existing.every((button, i) => button.dataset.galleryPaint === palette[i])
    ) {
      existing.forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.galleryPaint === color),
        ),
      );
    } else {
      swatches.replaceChildren();
      for (const hex of palette) {
        const button = document.createElement("button");
        button.type = "button";
        button.style.backgroundColor = hex;
        button.dataset.galleryPaint = hex;
        button.setAttribute("aria-label", "Aplică " + hex);
        button.setAttribute("aria-pressed", String(color === hex));
        button.addEventListener("click", () => select(hex), { signal });
        swatches.append(button);
      }
    }
    native.value = color;
    details.style.setProperty("--paint-color", color);
  }
  let displayedIndex = 0,
    slideSerial = 0;
  const animations = new Set<Animation>();
  orbit.dataset.transition = "slide";
  orbit.dataset.animating = "false";
  function slideTo(current: number, direction: number) {
    const previous = displayedIndex;
    displayedIndex = current;
    if (previous === current) return;
    const id = ++slideSerial;
    for (const animation of animations) animation.cancel();
    animations.clear();
    const frames = [...root.querySelectorAll<HTMLElement>("[data-frame]")];
    for (const frame of frames) {
      delete frame.dataset.sliding;
      delete frame.dataset.slideOwner;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      orbit.dataset.animating = "false";
      return;
    }
    const outgoing = frames[previous],
      incoming = frames[current];
    outgoing.dataset.sliding = "true";
    outgoing.dataset.slideOwner = String(id);
    orbit.dataset.animating = "true";
    const timing = { duration: 480, easing: "cubic-bezier(.22,.61,.36,1)" };
    const out = outgoing.animate(
      [
        { transform: "translateX(0)" },
        { transform: `translateX(${-direction * 110}%)` },
      ],
      timing,
    );
    const enter = incoming.animate(
      [
        { transform: `translateX(${direction * 110}%)` },
        { transform: "translateX(0)" },
      ],
      timing,
    );
    animations.add(out);
    animations.add(enter);
    void Promise.allSettled([out.finished, enter.finished]).then(() => {
      animations.delete(out);
      animations.delete(enter);
      if (disposed) return;
      if (outgoing.dataset.slideOwner === String(id)) {
        delete outgoing.dataset.sliding;
        delete outgoing.dataset.slideOwner;
      }
      if (slideSerial === id) orbit.dataset.animating = "false";
    });
  }
  async function show(next: number) {
    const direction = next >= index ? 1 : -1;
    index = (next + photoViews.length) % photoViews.length;
    const current = index,
      version = ++request;
    try {
      await painter.paint(photoViews[current].file, color);
    } catch {
      status.textContent =
        "Culoarea nu poate fi simulată. Fotografia originală rămâne disponibilă.";
      return;
    }
    if (disposed || version !== request) return;
    orbit.dataset.view = photoViews[current].file;
    orbit.dataset.paint = color;
    root.querySelectorAll<HTMLElement>("[data-frame]").forEach((frame, i) => {
      frame.dataset.active = String(i === current);
      frame.setAttribute("aria-hidden", String(i !== current));
    });
    root
      .querySelectorAll("[data-photo-index]")
      .forEach((b, i) => b.setAttribute("aria-pressed", String(i === current)));
    slideTo(current, direction);
    root.querySelector(".photo-caption")!.textContent =
      `${photoViews[current].label} · ${current + 1} / ${photoViews.length}`;
  }
  function select(hex: string) {
    if (!validHex(hex)) return;
    color = hex.toUpperCase();
    renderPalette();
    void show(index);
    status.textContent = "Nuanță simulată · " + color;
    saveSelection();
  }
  root
    .querySelector(".photo-prev")!
    .addEventListener("click", () => void show(index - 1), { signal });
  root
    .querySelector(".photo-next")!
    .addEventListener("click", () => void show(index + 1), { signal });
  root
    .querySelectorAll<HTMLElement>("[data-photo-index]")
    .forEach((b) =>
      b.addEventListener(
        "click",
        () => void show(Number(b.dataset.photoIndex)),
        { signal },
      ),
    );
  orbit.addEventListener(
    "keydown",
    (e) => {
      if (e.target !== orbit) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        void show(index + (e.key === "ArrowRight" ? 1 : -1));
      }
      if (e.key === "Home") {
        e.preventDefault();
        void show(0);
      }
    },
    { signal },
  );
  native.addEventListener("input", () => select(native.value), { signal });
  root
    .querySelector(".palette-reset")!
    .addEventListener("click", () => select("#111318"), { signal });
  root.querySelector(".palette-generate")!.addEventListener(
    "click",
    () => {
      const n = crypto.getRandomValues(new Uint32Array(1))[0];
      const hue = n % 360;
      palette = Array.from({ length: 6 }, (_, i) =>
        hsvToHex(
          (hue + i * 47) % 360,
          0.35 + ((n >>> (i * 3)) % 45) / 100,
          0.45 + (i % 3) * 0.2,
        ),
      );
      renderPalette();
      status.textContent = "Paletă nouă · alege o nuanță";
      saveSelection();
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!details.contains(e.target as Node)) details.open = false;
    },
    { signal },
  );
  details.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        details.open = false;
        details.querySelector<HTMLElement>("summary")!.focus();
      }
    },
    { signal },
  );
  renderPalette();
  void show(0);
  return () => {
    disposed = true;
    controller.abort();
    painter.dispose();
    slideSerial++;
    for (const animation of animations) animation.cancel();
    animations.clear();
    if (saveTimer) {
      clearTimeout(saveTimer);
      void options.onChange(color, palette).catch(() => {});
    }
  };
}

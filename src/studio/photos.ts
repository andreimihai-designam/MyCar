import { studioMarkup, mountStudio } from "./studio";
export const photoViews = [
  { file: "left", label: "Lateral stânga" },
  { file: "front", label: "Față" },
  { file: "right", label: "Lateral dreapta" },
  { file: "rear", label: "Spate" },
] as const;
const icon = (path: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const garage = icon(
  '<path d="m3 10 2-6h14l2 6v9h-3v-3H6v3H3zM3 10h18M7 13h1m8 0h1"/>',
);
const bell = icon(
  '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
);
const gauge = icon(
  '<path d="M4 19a9 9 0 1 1 16 0M12 14l4-5M6 13h1m10 0h1M12 5v1"/>',
);
const fuel = icon(
  '<path d="M4 21V4h9v17M3 21h11M4 10h9m0 3h3v5a2 2 0 0 0 4 0V9l-3-3"/>',
);
const paper = icon('<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/>');
function escape(value: string) {
  return value.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
}
export function photoDashboard(options: {
  title?: string;
  range?: number | null;
  level?: string;
  active?: boolean;
  warnings?: number;
}) {
  const title = escape(options.title || "VOLKSWAGEN GOLF VI");
  return `<section class="photo-dashboard" aria-label="Vehicul și fotografii reale"><div class="photo-top"><a href="#vehicles" aria-label="Deschide garajul">${garage}</a><div><h2>${title}</h2><p>Drum bun!</p></div><button type="button" data-action="notifications" aria-label="Notificări (${options.warnings || 0})" aria-expanded="false" aria-controls="notifications-panel">${bell}</button></div><div class="photo-range"><div><strong>${options.range == null ? "—" : options.range}</strong><span>KM</span><i></i>${fuel}<strong>${options.level ? escape(options.level) : "—"}</strong><span>%</span></div><p>Autonomie și nivel estimate</p><small>${options.level ? "Pe baza datelor introduse manual" : "Adaugă datele de combustibil pentru estimare"}</small></div><div class="photo-orbit" tabindex="0" role="group" aria-roledescription="carusel" aria-label="Mașina reală: patru unghiuri. Glisează sau folosește săgețile." data-view="left"><div class="photo-ground" aria-hidden="true"></div>${photoViews.map((v, i) => `<img src="${import.meta.env.BASE_URL}car-views/${v.file}.png" alt="Golf VI fotografiat: ${v.label}. Plăcuță acoperită." width="1200" height="600" draggable="false" ${i ? "hidden" : 'fetchpriority="high"'} data-photo="${v.file}">`).join("")}<button type="button" class="photo-prev" aria-label="Unghiul anterior">‹</button><button type="button" class="photo-next" aria-label="Unghiul următor">›</button></div><div class="photo-positions" aria-label="Alege unghiul fotografiei">${photoViews.map((v, i) => `<button type="button" data-photo-index="${i}" aria-label="${v.label}" aria-pressed="${i === 0}"><span></span></button>`).join("")}</div><p class="photo-caption" aria-live="polite">Lateral stânga · 1 / 4</p><p class="photo-swipe">Glisează pentru a schimba unghiul · 4 fotografii reale</p><div class="photo-state"><span>${garage} Fotografii Golf VI</span><span>${paper} Număr protejat</span></div><div class="photo-actions">${options.active ? `<button type="button" data-action="add" data-kind="odometer_logs">${gauge}<span>Kilometraj</span></button><button type="button" data-action="add" data-kind="fuel_logs">${fuel}<span>Alimentare</span></button><a href="#documents">${paper}<span>Acte</span></a>` : `<a href="#vehicles">${garage}<span>Garaj</span></a><a href="#fuel_logs">${fuel}<span>Alimentări</span></a><a href="#documents">${paper}<span>Acte</span></a>`}</div><a class="photo-service" href="#maintenance_tasks"><span>Întreținere și service<small>Înregistrările tale locale</small></span><span>›</span></a><p class="photo-limitation">Vizualizare în 4 poziții; unghiurile intermediare nu sunt disponibile.</p></section><details class="color-simulator"><summary>Simulator de culoare · model 3D aproximativ</summary><p class="muted">Fotografiile reale își păstrează culoarea. Explorează vopseaua separat pe modelul stilizat.</p><div class="simulator-slot"></div></details>`;
}
export function mountPhotoDashboard(
  root: HTMLElement,
  options: Parameters<typeof mountStudio>[1],
) {
  const orbit = root.querySelector<HTMLElement>(".photo-orbit")!;
  const controller = new AbortController();
  const signal = controller.signal;
  let index = 0,
    pointer: number | null = null,
    startX = 0,
    startY = 0;
  let disposeStudio: (() => void) | undefined;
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
  root.querySelectorAll<HTMLElement>("[data-photo-index]").forEach((b) =>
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
  orbit.addEventListener(
    "pointerdown",
    (e) => {
      if (
        (e.target as HTMLElement).closest("button") ||
        !e.isPrimary ||
        e.button !== 0
      )
        return;
      pointer = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      orbit.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  orbit.addEventListener(
    "pointerup",
    (e) => {
      if (pointer !== e.pointerId) return;
      pointer = null;
      const dx = e.clientX - startX,
        dy = e.clientY - startY;
      if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy) * 1.2)
        show(index + (dx < 0 ? 1 : -1));
      if (orbit.hasPointerCapture(e.pointerId))
        orbit.releasePointerCapture(e.pointerId);
    },
    { signal },
  );
  orbit.addEventListener(
    "pointercancel",
    () => {
      pointer = null;
    },
    { signal },
  );
  const details = root.querySelector<HTMLDetailsElement>(".color-simulator")!;
  details.addEventListener(
    "toggle",
    () => {
      if (details.open && !disposeStudio) {
        const slot = details.querySelector<HTMLElement>(".simulator-slot")!;
        slot.innerHTML = studioMarkup();
        disposeStudio = mountStudio(slot, options);
      } else if (!details.open && disposeStudio) {
        disposeStudio();
        disposeStudio = undefined;
        details.querySelector(".simulator-slot")!.replaceChildren();
      }
    },
    { signal },
  );
  return () => {
    controller.abort();
    disposeStudio?.();
  };
}

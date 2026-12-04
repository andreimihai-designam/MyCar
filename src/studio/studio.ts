import { hexToHsv, hsvToHex, validHex } from "./color";
import type { SceneController, Finish } from "./scene";
export function studioMarkup() {
  return `<section class="car-studio" aria-labelledby="studio-title"><div class="studio-heading"><div><p class="eyebrow">JARVIS AUTO · CONFIGURATOR VIZUAL</p><h2 id="studio-title">Golf VI · Studio 3D</h2><p class="muted">Model aproximativ cu 5 uși, realizat după referințe. Plăcuțe neutre.</p></div><span class="tag">360° INTERACTIV</span></div><div class="studio-layout"><div class="studio-view"><div id="car-stage" class="studio-stage" aria-busy="true"><p class="studio-loading" role="status">Se pregătește modelul 3D…</p></div><div class="studio-controls" aria-label="Comenzi vizualizare 3D"><button type="button" data-view="left" aria-label="Rotește spre stânga">Rotește spre stânga</button><button type="button" data-view="right" aria-label="Rotește spre dreapta">Rotește spre dreapta</button><button type="button" data-view="in" aria-label="Apropie modelul">+</button><button type="button" data-view="out" aria-label="Depărtează modelul">−</button><button type="button" data-view="reset">Resetează vederea</button><button type="button" data-view="auto" aria-pressed="false">Rotire automată</button></div><p class="studio-hint">Trage cu mouse-ul sau cu degetul pentru rotire. Rotiță / două degete pentru zoom. Pe model: săgeți, +, − și Home.</p></div><div class="paint-panel"><p class="eyebrow">CULOARE SIMULATĂ</p><h3>Explorează altă nuanță</h3><div class="wheel-wrap"><canvas class="color-wheel" width="224" height="224" tabindex="0" role="slider" aria-label="Cerc cromatic: nuanță" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0" aria-describedby="color-help"></canvas><span class="wheel-cursor" aria-hidden="true"></span></div><p id="color-help" class="studio-hint">Cercul alege nuanța și saturația. Săgeți stânga/dreapta: nuanță; sus/jos: saturație.</p><label>Luminozitate<input id="paint-value" type="range" min="0" max="100" value="100"></label><div class="paint-inputs"><label>Culoare caroserie<input id="paint-native" type="color" value="#111318"></label><label>Cod HEX<input id="paint-hex" type="text" maxlength="7" pattern="#[0-9A-Fa-f]{6}" value="#111318" spellcheck="false" autocomplete="off"></label></div><div class="paint-swatches" aria-label="Culori rapide">${[
    ["Negru", "#111318"],
    ["Alb", "#E6E7E8"],
    ["Argintiu", "#AEB5BE"],
    ["Roșu", "#C72B36"],
    ["Albastru", "#245B98"],
    ["Verde", "#236657"],
  ]
    .map(
      ([label, hex]) =>
        `<button type="button" class="paint-swatch" data-paint="${hex}" style="--swatch:${hex}" aria-label="${label}"></button>`,
    )
    .join(
      "",
    )}</div><label>Finisaj simulat<select id="paint-finish"><option value="gloss">Lucios</option><option value="metallic">Metalic</option><option value="matte">Mat</option></select></label><button type="button" class="paint-reset">Revino la negru</button><p class="paint-status" role="status" aria-live="polite"></p></div></div><p class="studio-disclaimer"><a href="/MyCar/models/golf-vi-reference.glb" download="golf-vi-reference.glb">Descarcă modelul 3D aproximativ (.glb)</a><br>Previzualizare orientativă, nu scanare sau model CAD exact. Nuanța reală depinde de vopsea, lumină și ecran. Modelul nu conține numărul real de înmatriculare și nu creează înregistrări în garaj.</p></section>`;
}
export function mountStudio(
  root: HTMLElement,
  options: {
    color?: string;
    finish?: string;
    onChange: (hex: string, finish: Finish) => Promise<unknown>;
  },
) {
  const stage = root.querySelector<HTMLElement>("#car-stage")!;
  const wheel = root.querySelector<HTMLCanvasElement>(".color-wheel")!;
  const marker = root.querySelector<HTMLElement>(".wheel-cursor")!;
  const brightness = root.querySelector<HTMLInputElement>("#paint-value")!;
  const native = root.querySelector<HTMLInputElement>("#paint-native")!;
  const hex = root.querySelector<HTMLInputElement>("#paint-hex")!;
  const finishInput = root.querySelector<HTMLSelectElement>("#paint-finish")!;
  const status = root.querySelector<HTMLElement>(".paint-status")!;
  let color = validHex(options.color || "")
    ? options.color!.toUpperCase()
    : "#111318";
  let hsv = hexToHsv(color);
  let finish: Finish = ["gloss", "metallic", "matte"].includes(
    options.finish || "",
  )
    ? (options.finish as Finish)
    : "gloss";
  let controller: SceneController | undefined;
  let disposed = false,
    timer: ReturnType<typeof setTimeout> | undefined,
    auto = false;
  let saveVersion = 0;
  function saveSelection() {
    if (timer) clearTimeout(timer);
    const version = ++saveVersion;
    const capturedColor = color,
      capturedFinish = finish;
    status.textContent = "Culoare de previzualizare · " + color;
    timer = setTimeout(() => {
      void options
        .onChange(capturedColor, capturedFinish)
        .then(() => {
          if (!disposed && version === saveVersion)
            status.textContent =
              "Previzualizare salvată local · " + capturedColor;
        })
        .catch(() => {
          if (!disposed)
            status.textContent =
              "Culoarea este previzualizată, dar salvarea locală a eșuat.";
        });
    }, 220);
  }
  function update(save = false) {
    native.value = color;
    hex.value = color;
    hex.setCustomValidity("");
    brightness.value = String(Math.round(hsv.v * 100));
    finishInput.value = finish;
    const radians = (hsv.h * Math.PI) / 180;
    marker.style.left =
      ((112 + Math.cos(radians) * 102 * hsv.s) / 224) * 100 + "%";
    marker.style.top =
      ((112 + Math.sin(radians) * 102 * hsv.s) / 224) * 100 + "%";
    marker.style.background = color;
    wheel.setAttribute("aria-valuenow", String(Math.round(hsv.h) % 360));
    wheel.setAttribute("aria-valuetext", color);
    root.dataset.color = color;
    controller?.setColor(color);
    if (save) saveSelection();
  }
  function select(value: string) {
    if (!validHex(value)) {
      hex.setCustomValidity("Folosește un cod HEX de forma #RRGGBB.");
      hex.reportValidity();
      return;
    }
    color = value.toUpperCase();
    hsv = hexToHsv(color);
    update(true);
  }
  const context = wheel.getContext("2d");
  if (context) {
    const pixels = context.createImageData(224, 224);
    for (let y = 0; y < 224; y++)
      for (let x = 0; x < 224; x++) {
        const dx = x - 112,
          dy = y - 112,
          r = Math.hypot(dx, dy) / 102;
        if (r > 1) continue;
        const hue = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
        const c = hsvToHex(hue, r, 1);
        const index = (y * 224 + x) * 4;
        pixels.data[index] = parseInt(c.slice(1, 3), 16);
        pixels.data[index + 1] = parseInt(c.slice(3, 5), 16);
        pixels.data[index + 2] = parseInt(c.slice(5, 7), 16);
        pixels.data[index + 3] = 255;
      }
    context.putImageData(pixels, 0, 0);
  }
  function choosePointer(event: PointerEvent) {
    const rect = wheel.getBoundingClientRect();
    const dx = ((event.clientX - rect.left) * 224) / rect.width - 112,
      dy = ((event.clientY - rect.top) * 224) / rect.height - 112;
    hsv.h = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
    hsv.s = Math.min(1, Math.hypot(dx, dy) / 102);
    if (hsv.v < 0.2) hsv.v = 0.8;
    color = hsvToHex(hsv.h, hsv.s, hsv.v);
    update(true);
  }
  const down = (event: PointerEvent) => {
    event.preventDefault();
    wheel.setPointerCapture(event.pointerId);
    choosePointer(event);
  };
  const move = (event: PointerEvent) => {
    if (wheel.hasPointerCapture(event.pointerId)) choosePointer(event);
  };
  const up = (event: PointerEvent) => {
    if (wheel.hasPointerCapture(event.pointerId))
      wheel.releasePointerCapture(event.pointerId);
  };
  wheel.addEventListener("pointerdown", down);
  wheel.addEventListener("pointermove", move);
  wheel.addEventListener("pointerup", up);
  wheel.addEventListener("pointercancel", up);
  wheel.addEventListener("keydown", (event) => {
    if (
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(
        event.key,
      )
    ) {
      event.preventDefault();
      if (event.key === "ArrowLeft") hsv.h = (hsv.h + 355) % 360;
      if (event.key === "ArrowRight") hsv.h = (hsv.h + 5) % 360;
      if (event.key === "ArrowUp") hsv.s = Math.min(1, hsv.s + 0.05);
      if (event.key === "ArrowDown") hsv.s = Math.max(0, hsv.s - 0.05);
      if (event.key === "Home") hsv.s = 0;
      color = hsvToHex(hsv.h, hsv.s, hsv.v);
      update(true);
    }
  });
  brightness.addEventListener("input", () => {
    hsv.v = Number(brightness.value) / 100;
    color = hsvToHex(hsv.h, hsv.s, hsv.v);
    update(true);
  });
  native.addEventListener("input", () => select(native.value));
  hex.addEventListener("change", () => select(hex.value));
  for (const swatch of root.querySelectorAll<HTMLButtonElement>("[data-paint]"))
    swatch.addEventListener("click", () => select(swatch.dataset.paint!));
  root.querySelector(".paint-reset")!.addEventListener("click", () => {
    finish = "gloss";
    controller?.setFinish(finish);
    select("#111318");
  });
  finishInput.addEventListener("change", () => {
    finish = finishInput.value as Finish;
    controller?.setFinish(finish);
    saveSelection();
  });
  const buttons = root.querySelectorAll<HTMLButtonElement>("[data-view]");
  for (const button of buttons) {
    button.disabled = true;
    button.addEventListener("click", () => {
      if (!controller) return;
      switch (button.dataset.view) {
        case "left":
          controller.rotate(-Math.PI / 9);
          break;
        case "right":
          controller.rotate(Math.PI / 9);
          break;
        case "in":
          controller.zoom(0.9);
          break;
        case "out":
          controller.zoom(1.1);
          break;
        case "reset":
          controller.reset();
          break;
        case "auto":
          auto = !auto;
          controller.setAutoRotate(auto);
          button.setAttribute("aria-pressed", String(auto));
          button.textContent = auto ? "Oprește rotirea" : "Rotire automată";
          break;
      }
    });
  }
  function failed(message: string) {
    stage.setAttribute("aria-busy", "false");
    stage.dataset.state = "error";
    const p = document.createElement("p");
    p.className = "studio-error";
    p.setAttribute("role", "status");
    p.textContent = message;
    stage.append(p);
    for (const button of buttons) button.disabled = true;
  }
  stage.addEventListener("studio-context-lost", () => {
    controller?.dispose();
    failed(
      "Contextul grafic a fost întrerupt. Reîncarcă pagina pentru a reporni vizualizarea; datele salvate nu sunt afectate.",
    );
  });
  update();
  void import("./scene")
    .then(({ createCarScene }) => {
      if (disposed) return;
      controller = createCarScene(stage, color, finish);
      stage.querySelector(".studio-loading")?.remove();
      stage.setAttribute("aria-busy", "false");
      stage.dataset.state = "ready";
      for (const button of buttons) button.disabled = false;
      status.textContent = "Previzualizare locală · " + color;
    })
    .catch((error) => {
      if (disposed) return;
      stage.querySelector(".studio-loading")?.remove();
      failed(
        error instanceof Error
          ? error.message
          : "Modelul 3D nu poate fi încărcat.",
      );
    });
  return () => {
    disposed = true;
    if (timer) {
      clearTimeout(timer);
      void options.onChange(color, finish).catch(() => {});
    }
    controller?.dispose();
  };
}

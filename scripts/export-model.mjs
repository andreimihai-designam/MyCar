import { URL } from "node:url";
import console from "node:console";
import { mkdirSync, writeFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { createHatchback } from "../src/studio/car-model.ts";
// GLTFExporter uses the browser FileReader API even for texture-free binary output.
globalThis.FileReader = class {
  result = null;
  onloadend = null;
  onerror = null;
  readAsArrayBuffer(blob) {
    blob
      .arrayBuffer()
      .then((result) => {
        this.result = result;
        this.onloadend?.();
      })
      .catch((error) => this.onerror?.(error));
  }
  readAsDataURL(blob) {
    blob
      .arrayBuffer()
      .then((result) => {
        this.result =
          "data:" +
          blob.type +
          ";base64," +
          Buffer.from(result).toString("base64");
        this.onloadend?.();
      })
      .catch((error) => this.onerror?.(error));
  }
};
const { car } = createHatchback();
const binary = await new GLTFExporter().parseAsync(car, { binary: true });
if (!(binary instanceof ArrayBuffer)) throw Error("Expected binary GLB.");
mkdirSync(new URL("../public/models/", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../public/models/golf-vi-reference.glb", import.meta.url),
  Buffer.from(binary),
);
console.log(
  "Exported original approximate 3D model with neutral plates:",
  binary.byteLength,
  "bytes",
);

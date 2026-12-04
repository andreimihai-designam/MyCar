import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { createHatchback } from "../src/studio/car-model";
import { hsvToHex, hexToHsv, validHex } from "../src/studio/color";
describe("3D reference geometry and privacy", () => {
  it("creates a finite true 3D five-door exterior with four wheels and neutral plates", () => {
    const { car, paintMaterials } = createHatchback();
    const bounds = new THREE.Box3().setFromObject(car);
    const size = bounds.getSize(new THREE.Vector3());
    expect(size.z).toBeGreaterThan(4);
    expect(size.x).toBeGreaterThan(1.7);
    expect(size.y).toBeGreaterThan(1.4);
    expect(
      car.children.filter((x) => x.name.startsWith("Wheel_")),
    ).toHaveLength(4);
    expect(
      car.children.filter((x) => x.name.startsWith("Door_handle_")),
    ).toHaveLength(4);
    expect(car.userData.plateRedacted).toBe(true);
    expect(paintMaterials.length).toBeGreaterThan(2);
    let plates = 0;
    car.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const values = obj.geometry.getAttribute("position").array;
        expect([...values].every(Number.isFinite)).toBe(true);
        if (obj.name.startsWith("Blank_plate_")) {
          plates++;
          const material = obj.material as THREE.MeshStandardMaterial;
          expect(material.name).toBe("BlankPrivacyPlate");
          expect(material.map).toBeNull();
        }
      }
    });
    expect(plates).toBe(2);
  });
  it("paints only the body, preserving windows, tires, lights and plates", () => {
    const { car, paintMaterials } = createHatchback();
    const materials = new Set<THREE.MeshStandardMaterial>();
    car.traverse((obj) => {
      if (obj instanceof THREE.Mesh)
        for (const m of Array.isArray(obj.material)
          ? obj.material
          : [obj.material])
          materials.add(m as THREE.MeshStandardMaterial);
    });
    const protectedMaterials = [...materials].filter(
      (m) => m.name !== "BodyPaint",
    );
    const before = protectedMaterials.map((m) => m.color.getHexString());
    for (const m of paintMaterials) m.color.set("#cc2244");
    expect(protectedMaterials.map((m) => m.color.getHexString())).toEqual(
      before,
    );
    expect(
      paintMaterials.every((m) => m.color.getHexString() === "cc2244"),
    ).toBe(true);
  });
});
describe("paint color conversions", () => {
  it.each(["#000000", "#FFFFFF", "#C72B36", "#245B98", "#236657", "#111318"])(
    "round trips %s",
    (hex) => {
      const hsv = hexToHsv(hex);
      expect(hsvToHex(hsv.h, hsv.s, hsv.v)).toBe(hex);
    },
  );
  it("rejects invalid codes", () => {
    expect(validHex("#fff")).toBe(false);
    expect(validHex("red")).toBe(false);
    expect(() => hexToHsv("#zzzzzz")).toThrow();
  });
});

import { fitCarCamera } from "../src/studio/camera";
it.each([0.85, 1.2, 2])(
  "fits the whole car into the view at aspect %s",
  (aspect) => {
    const { car } = createHatchback();
    const bounds = new THREE.Box3().setFromObject(car);
    const camera = new THREE.PerspectiveCamera(36, aspect, 0.05, 60);
    fitCarCamera(
      camera,
      bounds,
      new THREE.Vector3(0, 0.72, 0),
      new THREE.Vector3(1, 0.38, 1.4),
    );
    for (const x of [bounds.min.x, bounds.max.x])
      for (const y of [bounds.min.y, bounds.max.y])
        for (const z of [bounds.min.z, bounds.max.z]) {
          const p = new THREE.Vector3(x, y, z).project(camera);
          expect(Math.abs(p.x)).toBeLessThan(1);
          expect(Math.abs(p.y)).toBeLessThan(1);
        }
  },
);

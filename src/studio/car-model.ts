import * as THREE from "three";

/** Original reference-based geometry. Not a scan or an exact manufacturer CAD model. */
export function createHatchback() {
  const car = new THREE.Group();
  car.name = "Golf_VI_reference_approximation";
  const paint = new THREE.MeshPhysicalMaterial({
    color: "#111318",
    metalness: 0.65,
    roughness: 0.27,
    clearcoat: 1,
    clearcoatRoughness: 0.16,
  });
  paint.name = "BodyPaint";
  const black = new THREE.MeshStandardMaterial({
    color: "#080a0c",
    roughness: 0.62,
  });
  black.name = "Trim";
  const rubber = new THREE.MeshStandardMaterial({
    color: "#111214",
    roughness: 0.92,
  });
  rubber.name = "Tires";
  const silver = new THREE.MeshStandardMaterial({
    color: "#c6ccd4",
    metalness: 0.9,
    roughness: 0.24,
  });
  silver.name = "Alloy";
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#182a31",
    metalness: 0.2,
    roughness: 0.14,
    clearcoat: 1,
    side: THREE.DoubleSide,
  });
  glass.name = "Windows";
  const lens = new THREE.MeshPhysicalMaterial({
    color: "#d9e3ed",
    metalness: 0.3,
    roughness: 0.12,
    clearcoat: 1,
    side: THREE.DoubleSide,
  });
  lens.name = "Headlights";
  const red = new THREE.MeshPhysicalMaterial({
    color: "#a20917",
    metalness: 0.15,
    roughness: 0.19,
    clearcoat: 1,
    emissive: "#360005",
    side: THREE.DoubleSide,
  });
  red.name = "Taillights";
  const plateMaterial = new THREE.MeshStandardMaterial({
    color: "#555c65",
    roughness: 0.85,
  });
  plateMaterial.name = "BlankPrivacyPlate";
  const mesh = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    name: string,
    position: [number, number, number] = [0, 0, 0],
  ) => {
    const obj = new THREE.Mesh(geometry, material);
    obj.name = name;
    obj.position.set(...position);
    obj.castShadow = true;
    obj.receiveShadow = true;
    car.add(obj);
    return obj;
  };
  const box = (
    name: string,
    size: [number, number, number],
    pos: [number, number, number],
    mat: THREE.Material = black,
  ) => mesh(new THREE.BoxGeometry(...size), mat, name, pos);
  const tube = (
    name: string,
    points: THREE.Vector3[],
    radius = 0.006,
    mat: THREE.Material = black,
  ) =>
    mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points),
        Math.max(12, points.length * 5),
        radius,
        6,
        false,
      ),
      mat,
      name,
    );
  const polygon = (name: string, points: number[][], mat: THREE.Material) => {
    const positions = points.flat();
    const indices = [];
    for (let i = 1; i < points.length - 1; i++) indices.push(0, i, i + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return mesh(g, mat, name);
  };
  const width = (z: number) => 0.88 - 0.1 * Math.pow(Math.abs(z) / 2.12, 5);
  const belt = (z: number) => 0.94 + 0.045 * Math.cos(z * 0.8);
  const arch = (z: number) => {
    let bottom = 0.3;
    for (const axle of [-1.29, 1.28]) {
      const distance = Math.abs(z - axle);
      if (distance < 0.385)
        bottom = Math.max(bottom, 0.36 + Math.sqrt(0.385 ** 2 - distance ** 2));
    }
    return bottom;
  };
  // The side sheets really stop at the wheel arches; wheels are not painted over.
  for (const side of [-1, 1]) {
    const positions: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= 180; i++) {
      const z = -2.09 + (i * 4.18) / 180;
      const low = arch(z);
      for (let j = 0; j <= 8; j++) {
        const v = j / 8;
        const y = THREE.MathUtils.lerp(low, belt(z), v);
        const x = side * (width(z) - 0.025 + Math.sin(v * Math.PI) * 0.035);
        positions.push(x, y, z);
        if (i < 180 && j < 8) {
          const a = i * 9 + j;
          indices.push(a, a + 9, a + 1, a + 1, a + 9, a + 10);
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const sidePaint = paint.clone();
    sidePaint.side = THREE.DoubleSide;
    sidePaint.name = "BodyPaint";
    mesh(geometry, sidePaint, "Body_side_" + side);
    tube(
      "Sill_" + side,
      [
        new THREE.Vector3(side * 0.87, 0.3, -0.85),
        new THREE.Vector3(side * 0.9, 0.29, 0),
        new THREE.Vector3(side * 0.87, 0.3, 0.85),
      ],
      0.028,
      paint,
    );
    // Five-door seams and handles, drawn onto the shaped side panel.
    for (const z of [-1.66, -0.48, 0.77]) {
      const end = arch(z) + 0.025;
      tube(
        "Door_seam_" + side + "_" + z,
        [
          new THREE.Vector3(side * (width(z) + 0.006), 0.97, z),
          new THREE.Vector3(side * (width(z) + 0.012), 0.68, z - 0.03),
          new THREE.Vector3(side * (width(z) - 0.008), end, z - 0.07),
        ],
        0.0045,
      );
    }
    for (const z of [-1.02, 0.08]) {
      const handle = box(
        "Door_handle_" + side + "_" + z,
        [0.025, 0.035, 0.18],
        [side * (width(z) + 0.025), 0.87, z],
        paint,
      );
      handle.rotation.y = side * 0.035;
      box(
        "Handle_recess_" + side + "_" + z,
        [0.022, 0.025, 0.14],
        [side * (width(z) + 0.027), 0.859, z],
        black,
      );
    }
    tube(
      "Belt_trim_" + side,
      [
        new THREE.Vector3(side * 0.855, 1.001, -1.78),
        new THREE.Vector3(side * 0.88, 1.012, -0.5),
        new THREE.Vector3(side * 0.864, 0.992, 0.78),
      ],
      0.009,
      black,
    );
  }
  // Curved hood and rear deck.
  for (const [name, z0, z1] of [
    ["Hood", 0.73, 2.09],
    ["Rear_deck", -2.09, -1.77],
  ] as const) {
    const p: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= 24; i++) {
      const z = THREE.MathUtils.lerp(z0, z1, i / 24);
      for (let j = 0; j <= 24; j++) {
        const x = ((j / 24) * 2 - 1) * width(z);
        p.push(x, belt(z) + 0.045 * (1 - (x / width(z)) ** 2), z);
        if (i < 24 && j < 24) {
          const a = i * 25 + j;
          idx.push(a, a + 25, a + 1, a + 1, a + 25, a + 26);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mat = paint.clone();
    mat.side = THREE.DoubleSide;
    mat.name = "BodyPaint";
    mesh(g, mat, name);
  }
  // Rounded bumper skins, with receding corners instead of a flat box front.
  for (const end of [-1, 1]) {
    const p: number[] = [],
      idx: number[] = [];
    for (let i = 0; i <= 12; i++) {
      const v = i / 12;
      const y = 0.33 + v * 0.63;
      const w = 0.82 + 0.025 * Math.sin(v * Math.PI);
      for (let j = 0; j <= 36; j++) {
        const u = (j / 36) * 2 - 1;
        const x = u * w;
        const z = end * (2.14 - 0.13 * u * u - 0.035 * (1 - v) * (1 - v));
        p.push(x, y + 0.012 * (1 - u * u), z);
        if (i < 12 && j < 36) {
          const a = i * 37 + j;
          idx.push(a, a + 37, a + 1, a + 1, a + 37, a + 38);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mat = paint.clone();
    mat.side = THREE.DoubleSide;
    mat.name = "BodyPaint";
    mesh(g, mat, end === 1 ? "Front_bumper" : "Rear_bumper");
  }
  // Cabin roof: Golf-shaped high rear roof and sloping windscreen.
  const sections = [
    [-1.85, 1.0, 0.77],
    [-1.55, 1.35, 0.69],
    [-1.28, 1.45, 0.655],
    [-0.65, 1.475, 0.65],
    [0.04, 1.445, 0.65],
    [0.78, 1.0, 0.79],
  ];
  const roofPositions: number[] = [];
  const roofIndices: number[] = [];
  for (let i = 0; i < sections.length; i++) {
    const [z, y, w] = sections[i];
    for (let j = 0; j <= 24; j++) {
      const t = (j / 24) * 2 - 1;
      roofPositions.push(t * w, y + 0.035 * (1 - t * t), z);
      if (i >= 2 && i < 4 && j < 24) {
        const a = i * 25 + j;
        roofIndices.push(a, a + 25, a + 1, a + 1, a + 25, a + 26);
      }
    }
  }
  const roofG = new THREE.BufferGeometry();
  roofG.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(roofPositions, 3),
  );
  roofG.setIndex(roofIndices);
  roofG.computeVertexNormals();
  const roofMat = paint.clone();
  roofMat.side = THREE.DoubleSide;
  roofMat.name = "BodyPaint";
  mesh(roofG, roofMat, "Roof");
  const sideX = (y: number) => 0.876 - (y - 0.99) * 0.46;
  for (const side of [-1, 1]) {
    polygon(
      "Cabin_side_" + side,
      [
        [side * 0.866, 0.99, 0.79],
        [side * 0.65, 1.445, 0.04],
        [side * 0.655, 1.45, -1.28],
        [side * 0.69, 1.35, -1.55],
        [side * 0.77, 1.0, -1.85],
      ],
      roofMat,
    );
    const windows = [
      [
        [0.69, 1.035],
        [0.015, 1.402],
        [-0.44, 1.423],
        [-0.44, 1.035],
      ],
      [
        [-0.52, 1.035],
        [-0.52, 1.423],
        [-1.25, 1.399],
        [-1.62, 1.065],
        [-1.55, 1.035],
      ],
    ];
    windows.forEach((shape, i) => {
      const points = shape.map(([z, y]) => [side * (sideX(y) + 0.007), y, z]);
      polygon("Window_rubber_" + side + "_" + i, points, black);
      const center = shape.reduce(
        (a, p) => [a[0] + p[0] / shape.length, a[1] + p[1] / shape.length],
        [0, 0],
      );
      polygon(
        "Side_glass_" + side + "_" + i,
        shape.map(([z, y]) => {
          const yy = center[1] + (y - center[1]) * 0.94;
          return [
            side * (sideX(yy) + 0.012),
            yy,
            center[0] + (z - center[0]) * 0.94,
          ];
        }),
        glass,
      );
    });
    tube(
      "Rear_door_frame_" + side,
      [
        new THREE.Vector3(side * 0.883, 0.99, -0.48),
        new THREE.Vector3(side * 0.666, 1.44, -0.48),
      ],
      0.013,
      black,
    );
    const mirror = mesh(
      new THREE.SphereGeometry(1, 24, 16),
      paint,
      "Mirror_" + side,
      [side * 0.985, 1.05, 0.64],
    );
    mirror.scale.set(0.16, 0.085, 0.12);
    box("Mirror_stalk_" + side, [0.12, 0.025, 0.06], [side * 0.87, 1.01, 0.6]);
    const mirrorFace = mesh(
      new THREE.SphereGeometry(1, 20, 12),
      silver,
      "Mirror_glass_" + side,
      [side * 0.988, 1.055, 0.565],
    );
    mirrorFace.scale.set(0.13, 0.058, 0.012);
    box(
      "Mirror_indicator_" + side,
      [0.24, 0.015, 0.022],
      [side * 0.998, 1.024, 0.718],
      lens,
    );
  }
  function curvedGlass(name: string, front: boolean) {
    const lowZ = front ? 0.76 : -1.84,
      topZ = front ? 0.035 : -1.28;
    const lowY = 1.025,
      topY = front ? 1.407 : 1.415;
    const p: number[] = [],
      idx: number[] = [];
    for (let i = 0; i <= 12; i++) {
      const v = i / 12;
      for (let j = 0; j <= 24; j++) {
        const u = (j / 24) * 2 - 1;
        const w = THREE.MathUtils.lerp(0.756, 0.625, v);
        p.push(
          u * w,
          THREE.MathUtils.lerp(lowY, topY, v) + 0.016 * (1 - u * u),
          THREE.MathUtils.lerp(lowZ, topZ, v) +
            (front ? 1 : -1) * 0.025 * (1 - u * u),
        );
        if (i < 12 && j < 24) {
          const a = i * 25 + j;
          idx.push(a, a + 25, a + 1, a + 1, a + 25, a + 26);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    mesh(g, glass, name);
  }
  curvedGlass("Front_windscreen", true);
  curvedGlass("Rear_windscreen", false);
  for (const side of [-1, 1])
    tube(
      "Windshield_wiper_" + side,
      [
        new THREE.Vector3(side * 0.1, 1.045, 0.79),
        new THREE.Vector3(side * 0.46, 1.08, 0.72),
      ],
      0.008,
    );
  tube(
    "Rear_wiper",
    [
      new THREE.Vector3(0.05, 1.08, -1.82),
      new THREE.Vector3(-0.4, 1.085, -1.815),
    ],
    0.012,
  );
  box("Roof_spoiler", [1.28, 0.045, 0.12], [0, 1.441, -1.39], paint);
  box("Third_brake_light", [0.5, 0.018, 0.016], [0, 1.423, -1.469], red);
  const aerial = mesh(
    new THREE.ConeGeometry(0.017, 0.19, 10),
    black,
    "Aerial",
    [0, 1.58, -1.18],
  );
  aerial.rotation.x = -0.16;
  // Front light clusters with distinct reflector lenses.
  for (const side of [-1, 1]) {
    const pts = [
      [0.3, 0.83],
      [0.4, 0.985],
      [0.73, 1.0],
      [0.85, 0.89],
      [0.75, 0.8],
    ].map(([x, y]) => [side * x, y, 2.17 - 0.13 * (x / 0.9) ** 2]);
    polygon("Headlight_outline_" + side, pts, black);
    polygon(
      "Headlight_lens_" + side,
      pts.map(([x, y, z]) => [x * 0.98, 0.9 + (y - 0.9) * 0.88, z + 0.006]),
      lens,
    );
    for (const [x, r] of [
      [0.66, 0.083],
      [0.45, 0.063],
    ]) {
      const lamp = mesh(
        new THREE.SphereGeometry(r, 20, 12),
        silver,
        "Headlight_reflector_" + side + "_" + x,
        [side * x, 0.899, 2.18 - 0.13 * (x / 0.9) ** 2],
      );
      lamp.scale.z = 0.18;
      const ring = mesh(
        new THREE.TorusGeometry(r * 0.78, 0.007, 8, 24),
        lens,
        "Headlight_ring_" + side + "_" + x,
        [side * x, 0.899, 2.194 - 0.13 * (x / 0.9) ** 2],
      );
      ring.castShadow = false;
    }
    const amber = new THREE.MeshStandardMaterial({
      color: "#ae6a24",
      roughness: 0.3,
    });
    mesh(new THREE.SphereGeometry(0.027, 12, 8), amber, "Indicator_" + side, [
      side * 0.55,
      0.96,
      2.18 - 0.13 * (0.55 / 0.9) ** 2,
    ]).scale.z = 0.3;
    polygon(
      "Rear_lamp_" + side,
      [
        [side * 0.4, 0.79, -2.15],
        [side * 0.4, 1.02, -2.15],
        [side * 0.8, 1.025, -2.05],
        [side * 0.865, 0.9, -2.04],
        [side * 0.78, 0.79, -2.055],
      ],
      red,
    );
    box(
      "Rear_clear_strip_" + side,
      [0.34, 0.04, 0.018],
      [side * 0.61, 0.825, -2.11],
      lens,
    );
    box(
      "Rear_reflector_" + side,
      [0.18, 0.035, 0.015],
      [side * 0.67, 0.4, -2.19],
      red,
    );
  }
  box("Upper_grille", [0.73, 0.125, 0.032], [0, 0.88, 2.167]);
  for (const y of [0.855, 0.91])
    box("Chrome_grille_" + y, [0.78, 0.008, 0.012], [0, y, 2.19], silver);
  box("Lower_grille", [1.18, 0.16, 0.03], [0, 0.445, 2.18]);
  for (const y of [0.403, 0.44, 0.478])
    box("Lower_slats_" + y, [1.15, 0.011, 0.018], [0, y, 2.205]);
  for (const side of [-1, 1]) {
    box("Side_intake_" + side, [0.23, 0.13, 0.025], [side * 0.72, 0.46, 2.185]);
    for (const y of [0.426, 0.475])
      box(
        "Intake_slats_" + side + "_" + y,
        [0.21, 0.009, 0.025],
        [side * 0.72, y, 2.205],
        silver,
      );
  }
  // Privacy is part of the asset, not a removable overlay: there is no plate text or image.
  for (const end of [-1, 1]) {
    box(
      "Plate_frame_" + end,
      [0.55, 0.137, 0.025],
      [0, end === 1 ? 0.637 : 0.6, end * 2.19],
    );
    box(
      "Blank_plate_" + end,
      [0.51, 0.1, 0.018],
      [0, end === 1 ? 0.637 : 0.6, end * 2.211],
      plateMaterial,
    );
  }
  for (const end of [-1, 1]) {
    const badge = mesh(
      new THREE.TorusGeometry(0.065, 0.008, 8, 32),
      silver,
      "Neutral_badge_" + end,
      [0, end === 1 ? 0.888 : 0.95, end * 2.207],
    );
    if (end === -1) badge.rotation.y = Math.PI;
  }
  tube(
    "Hatch_seam",
    [
      new THREE.Vector3(-0.4, 0.75, -2.188),
      new THREE.Vector3(-0.42, 1.02, -2.188),
      new THREE.Vector3(0, 1.065, -2.19),
      new THREE.Vector3(0.42, 1.02, -2.188),
      new THREE.Vector3(0.4, 0.75, -2.188),
    ],
    0.004,
  );
  box("Rear_valance", [1.43, 0.09, 0.04], [0, 0.32, -2.19]);
  for (const side of [-1, 1])
    for (const z of [-1.29, 1.28]) {
      const wheel = new THREE.Group();
      wheel.name = "Wheel_" + side + "_" + z;
      wheel.position.set(side * 0.875, 0.355, z);
      car.add(wheel);
      const add = (
        g: THREE.BufferGeometry,
        m: THREE.Material,
        name: string,
        x = 0,
      ) => {
        const o = new THREE.Mesh(g, m);
        o.name = name;
        o.position.x = x;
        o.castShadow = true;
        wheel.add(o);
        return o;
      };
      const tyre = add(
        new THREE.CylinderGeometry(0.337, 0.337, 0.215, 48),
        rubber,
        "Tire",
      );
      tyre.rotation.z = Math.PI / 2;
      const outer = side * 0.116;
      const sidewall = add(
        new THREE.TorusGeometry(0.267, 0.069, 14, 48),
        rubber,
        "Sidewall",
        outer,
      );
      sidewall.rotation.y = Math.PI / 2;
      const disc = add(
        new THREE.CylinderGeometry(0.218, 0.218, 0.025, 48),
        black,
        "Rim_dark",
        outer + side * 0.01,
      );
      disc.rotation.z = Math.PI / 2;
      const rim = add(
        new THREE.TorusGeometry(0.222, 0.014, 8, 48),
        silver,
        "Rim_lip",
        outer + side * 0.03,
      );
      rim.rotation.y = Math.PI / 2;
      const hub = add(
        new THREE.CylinderGeometry(0.065, 0.065, 0.028, 24),
        silver,
        "Hub",
        outer + side * 0.047,
      );
      hub.rotation.z = Math.PI / 2;
      for (let n = 0; n < 10; n++) {
        const angle = (n * Math.PI) / 5;
        for (const shift of [-0.016, 0.016]) {
          const spoke = add(
            new THREE.BoxGeometry(0.016, 0.16, 0.022),
            silver,
            "Split_spoke",
            outer + side * 0.037,
          );
          spoke.position.y = Math.cos(angle) * 0.133;
          spoke.position.z = Math.sin(angle) * 0.133 + shift;
          spoke.rotation.x = angle;
        }
      }
      const tread = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.16, 0.007, 0.018),
        black,
        48,
      );
      tread.name = "Tread";
      const helper = new THREE.Object3D();
      for (let n = 0; n < 48; n++) {
        const a = (n * Math.PI) / 24;
        helper.position.set(0, Math.cos(a) * 0.338, Math.sin(a) * 0.338);
        helper.rotation.x = a;
        helper.updateMatrix();
        tread.setMatrixAt(n, helper.matrix);
      }
      wheel.add(tread);
    }
  car.userData = {
    approximation: true,
    reference: "Golf VI five-door exterior",
    plateRedacted: true,
  };
  const paintMaterials = new Set<THREE.MeshPhysicalMaterial>();
  car.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const materials = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];
      for (const m of materials)
        if (m.name === "BodyPaint")
          paintMaterials.add(m as THREE.MeshPhysicalMaterial);
    }
  });
  return { car, paintMaterials: [...paintMaterials] };
}

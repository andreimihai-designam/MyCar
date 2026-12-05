import { fitCarCamera } from "./camera";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createHatchback } from "./car-model";
export type Finish = "gloss" | "metallic" | "matte";
export type SceneController = {
  setColor: (hex: string) => void;
  setFinish: (finish: Finish) => void;
  rotate: (angle: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
  setAutoRotate: (value: boolean) => void;
  dispose: () => void;
};
export function createCarScene(
  host: HTMLElement,
  color: string,
  finish: Finish,
): SceneController {
  const canvas = document.createElement("canvas");
  canvas.setAttribute(
    "aria-label",
    "Model auto 3D aproximativ, Golf VI cu 5 uși. Trage pentru rotire; folosește butoanele pentru control de la tastatură.",
  );
  canvas.tabIndex = 0;
  host.append(canvas);
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "low-power",
    });
  } catch {
    canvas.remove();
    throw Error(
      "Vizualizarea 3D necesită WebGL 2. Încearcă un browser actualizat, cu accelerarea grafică disponibilă. Datele aplicației rămân accesibile.",
    );
  }
  const gl = renderer.getContext();
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const software = /swiftshader|llvmpipe|software/i.test(
    debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "",
  );
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, software ? 1 : 1.5),
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#10151c");
  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 60);
  camera.position.set(3.9, 2.15, 5.0);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.72, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.085;
  controls.enablePan = false;
  controls.minDistance = 3.5;
  controls.maxDistance = 11;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI / 2 - 0.025;
  controls.autoRotateSpeed = 0.9;
  controls.saveState();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environmentScene = new RoomEnvironment();
  const environment = pmrem.fromScene(environmentScene, 0.04, 0.1, 100, {
    size: software ? 64 : 256,
  });
  scene.environment = environment.texture;
  environmentScene.dispose();
  pmrem.dispose();
  const ambient = new THREE.HemisphereLight("#e5efff", "#20252d", 2.2);
  scene.add(ambient);
  const key = new THREE.DirectionalLight("#fff4e8", 4);
  key.position.set(3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.normalBias = 0.035;
  scene.add(key);
  const rim = new THREE.DirectionalLight("#c3d6f4", 3);
  rim.position.set(-4, 3, -4);
  scene.add(rim);
  const { car, paintMaterials } = createHatchback();
  scene.add(car);
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(4.5, 72),
    new THREE.MeshStandardMaterial({
      color: "#080b10",
      roughness: 1,
      metalness: 0,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.008;
  ground.receiveShadow = true;
  ground.name = "Studio_ground";
  scene.add(ground);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.8, 0.008, 6, 96),
    new THREE.MeshBasicMaterial({ color: "#334052" }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.012;
  scene.add(ring);
  let disposed = false,
    frame = 0,
    visible = true,
    lastTime = 0;
  function schedule() {
    if (!disposed && visible && !document.hidden && !frame)
      frame = requestAnimationFrame(draw);
  }
  function draw(time: number) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 1 / 60;
    lastTime = time;
    const changed = controls.update(delta);
    renderer.render(scene, camera);
    if (controls.autoRotate || changed) schedule();
  }
  controls.addEventListener("change", schedule);
  controls.addEventListener("start", schedule);
  const bounds = new THREE.Box3().setFromObject(car);
  const homeDirection = new THREE.Vector3(1, 0.38, 1.4);
  function frameCar(reset = false) {
    const direction = reset
      ? homeDirection
      : camera.position.clone().sub(controls.target);
    const distance = fitCarCamera(camera, bounds, controls.target, direction);
    controls.maxDistance = Math.max(11, distance * 1.5);
    controls.update();
    controls.saveState();
    schedule();
  }
  const resize = new ResizeObserver(() => {
    const rect = host.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    frameCar();
  });
  resize.observe(host);
  const visibility = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible) schedule();
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    }
  });
  visibility.observe(host);
  const onVisible = () => {
    lastTime = 0;
    if (document.hidden) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  };
  document.addEventListener("visibilitychange", onVisible);
  const rotate = (angle: number) => {
    const offset = camera.position.clone().sub(controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    camera.position.copy(controls.target).add(offset);
    controls.update();
    schedule();
  };
  const zoom = (factor: number) => {
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(
      THREE.MathUtils.clamp(
        offset.length() * factor,
        controls.minDistance,
        controls.maxDistance,
      ),
    );
    camera.position.copy(controls.target).add(offset);
    controls.update();
    schedule();
  };
  const onKey = (event: KeyboardEvent) => {
    if (
      [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "+",
        "-",
      ].includes(event.key)
    ) {
      event.preventDefault();
      if (event.key === "ArrowLeft") rotate(-Math.PI / 12);
      if (event.key === "ArrowRight") rotate(Math.PI / 12);
      if (event.key === "ArrowUp" || event.key === "+") zoom(0.9);
      if (event.key === "ArrowDown" || event.key === "-") zoom(1.1);
      if (event.key === "Home") {
        frameCar(true);
      }
    }
  };
  canvas.addEventListener("keydown", onKey);
  const setColor = (hex: string) => {
    for (const material of paintMaterials) material.color.set(hex);
    host.dataset.paint = hex.toUpperCase();
    schedule();
  };
  const setFinish = (value: Finish) => {
    for (const material of paintMaterials) {
      material.metalness =
        value === "metallic" ? 0.78 : value === "matte" ? 0.03 : 0.28;
      material.roughness =
        value === "matte" ? 0.79 : value === "metallic" ? 0.27 : 0.22;
      material.clearcoat = value === "matte" ? 0 : 1;
    }
    host.dataset.finish = value;
    schedule();
  };
  const contextLost = (event: Event) => {
    event.preventDefault();
    if (!disposed) {
      host.dataset.context = "lost";
      host.dispatchEvent(new CustomEvent("studio-context-lost"));
    }
  };
  canvas.addEventListener("webglcontextlost", contextLost);
  setColor(color);
  setFinish(finish);
  schedule();
  return {
    setColor,
    setFinish,
    rotate,
    zoom,
    reset: () => {
      frameCar(true);
    },
    setAutoRotate: (value) => {
      controls.autoRotate = value;
      lastTime = 0;
      schedule();
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
      canvas.removeEventListener("keydown", onKey);
      canvas.removeEventListener("webglcontextlost", contextLost);
      controls.dispose();
      const geometries = new Set<THREE.BufferGeometry>(),
        materials = new Set<THREE.Material>();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          geometries.add(o.geometry);
          for (const mat of Array.isArray(o.material)
            ? o.material
            : [o.material])
            materials.add(mat);
        }
      });
      for (const g of geometries) g.dispose();
      for (const mat of materials) mat.dispose();
      key.shadow.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

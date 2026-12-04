import * as THREE from "three";
/** Fit every corner of the actual car bounds, excluding the decorative floor. */
export function fitCarCamera(
  camera: THREE.PerspectiveCamera,
  bounds: THREE.Box3,
  target: THREE.Vector3,
  direction: THREE.Vector3,
) {
  const backward = direction.clone().normalize();
  const right = new THREE.Vector3()
    .crossVectors(camera.up, backward)
    .normalize();
  const up = new THREE.Vector3().crossVectors(backward, right).normalize();
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2),
    tanH = tanV * camera.aspect;
  let distance = 0;
  for (const x of [bounds.min.x, bounds.max.x])
    for (const y of [bounds.min.y, bounds.max.y])
      for (const z of [bounds.min.z, bounds.max.z]) {
        const point = new THREE.Vector3(x, y, z).sub(target);
        distance = Math.max(
          distance,
          point.dot(backward) + Math.abs(point.dot(right)) / tanH,
          point.dot(backward) + Math.abs(point.dot(up)) / tanV,
        );
      }
  distance *= 1.16;
  camera.position.copy(target).addScaledVector(backward, distance);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  return distance;
}

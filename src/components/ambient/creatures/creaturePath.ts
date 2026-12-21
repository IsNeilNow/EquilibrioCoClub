import * as THREE from "three";

export type PathFunction = (u: number, out: THREE.Vector3) => THREE.Vector3;

/** Distribuye `count` puntos a distancia fija hacia atrás sobre la curva, desde `headU`. */
export function sampleTrail(path: PathFunction, headU: number, count: number, spacing: number, points: THREE.Vector3[], scratch: THREE.Vector3[]) {
  const [current, previous] = scratch as [THREE.Vector3, THREE.Vector3];
  path(headU, previous);
  points[0]!.copy(previous);
  let u = headU;
  let travelled = 0;
  let index = 1;
  for (let step = 0; index < count && step < 8000; step += 1) {
    u -= 0.003;
    path(u, current);
    travelled += current.distanceTo(previous);
    previous.copy(current);
    if (travelled >= spacing) {
      points[index]!.copy(current);
      index += 1;
      travelled -= spacing;
    }
  }
  return index;
}

export function trailTangent(points: THREE.Vector3[], count: number, index: number, out: THREE.Vector3) {
  return out.subVectors(points[Math.max(0, index - 1)]!, points[Math.min(count - 1, index + 1)]!).normalize();
}

/** Mitad visible del encuadre a una distancia dada de la cámara. */
export function viewExtent(camera: THREE.Camera, distance: number, aspect: number) {
  const fov = (camera as THREE.PerspectiveCamera).fov ?? 50;
  const height = distance * Math.tan(THREE.MathUtils.degToRad(fov / 2));
  return { width: height * aspect, height };
}

import * as THREE from "three";

export function taegeukHalf(top: boolean, depth = 0.12) {
  const shape = new THREE.Shape();
  shape.moveTo(-1, 0);
  shape.absarc(0, 0, 1, Math.PI, 0, top);
  shape.absarc(0.5, 0, 0.5, 0, Math.PI, false);
  shape.absarc(-0.5, 0, 0.5, 0, Math.PI, true);
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 48 });
}

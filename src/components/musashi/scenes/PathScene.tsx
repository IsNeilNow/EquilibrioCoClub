import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { cycle } from "@/components/ambient/scrollTracker";
import { Samurai } from "../Samurai";
import type { SceneTone } from "../sceneTone";

type Peak = [x: number, z: number, radius: number, height: number];

const nearPeaks: Peak[] = [[0.8, -3, 1.2, 1.6], [2.2, -2.6, 0.9, 1.1], [-0.9, -3.2, 1.1, 1.3]];
const vastPeaks: Peak[] = [[0.5, -4.2, 2, 2.6], [2.6, -3.8, 1.3, 1.7], [-1.9, -4.2, 1.4, 1.9]];

/** El caminante en su musha shugyō; con `vast`, pequeño frente a la montaña (la mirada kan). */
export function PathScene({ tone, vast = false }: { tone: SceneTone; vast?: boolean }) {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.4, 0.01, 1.2),
        new THREE.Vector3(-0.8, 0.01, 0.3),
        new THREE.Vector3(0.6, 0.01, -0.6),
        new THREE.Vector3(1.6, 0.01, -2.4),
      ]),
    [],
  );
  const road = useMemo(() => new THREE.TubeGeometry(curve, 40, 0.18, 4).scale(1, 0.05, 1), [curve]);
  useEffect(() => () => road.dispose(), [road]);
  const point = useMemo(() => new THREE.Vector3(), []);
  return (
    <>
      <mesh geometry={road}><meshToonMaterial color={tone.paper} /></mesh>
      {(vast ? vastPeaks : nearPeaks).map(([x, z, radius, height]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, height / 2, 0]}><coneGeometry args={[radius, height, 7]} /><meshToonMaterial color={tone.cloth} /></mesh>
          <mesh position={[0, height * 0.86, 0]}><coneGeometry args={[radius * 0.28, height * 0.28, 7]} /><meshToonMaterial color="#f2ece0" /></mesh>
        </group>
      ))}
      <Samurai
        tone={tone}
        scale={vast ? 0.5 : 0.75}
        animate={(time, parts) => {
          const along = 0.18 + cycle(time, 9) * 0.72;
          curve.getPointAt(along, point);
          parts.root.position.copy(point);
          curve.getTangentAt(along, point);
          parts.root.rotation.y = Math.atan2(point.x, point.z);
          const step = Math.sin(time * 6);
          parts.rightLeg.rotation.x = step * 0.4;
          parts.leftLeg.rotation.x = -step * 0.4;
          parts.rightArm.rotation.x = -step * 0.3;
          parts.leftArm.rotation.x = step * 0.3;
          parts.root.position.y = Math.abs(Math.cos(time * 6)) * 0.03;
        }}
      />
    </>
  );
}

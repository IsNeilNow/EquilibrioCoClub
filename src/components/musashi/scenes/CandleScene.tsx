import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { cycle, smoothStep } from "@/components/ambient/scrollTracker";
import type { SceneTone } from "../sceneTone";

/** La llama de la vela: el viento del deseo la agita y luego vuelve a quedarse recta. */
export function CandleScene({ tone }: { tone: SceneTone }) {
  const flame = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const progress = cycle(time, 5);
    const wind = (1 - smoothStep(0.15, 0.6, progress)) * (progress > 0.02 ? 1 : 0);
    if (!flame.current) return;
    flame.current.rotation.z = Math.sin(time * 13) * 0.5 * wind + Math.sin(time * 2) * 0.02;
    flame.current.scale.set(1 + wind * 0.25 * Math.sin(time * 17), 1 - wind * 0.3 + Math.sin(time * 5) * 0.03, 1);
  });
  return (
    <>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.22, 0.24, 1, 20]} /><meshToonMaterial color="#efe6d2" /></mesh>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.5, 0.55, 0.1, 24]} /><meshToonMaterial color={tone.ink} /></mesh>
      <mesh position={[0, 1.06, 0]}><cylinderGeometry args={[0.01, 0.01, 0.12, 6]} /><meshBasicMaterial color="#1b1512" /></mesh>
      <group ref={flame} position={[0, 1.1, 0]}>
        <mesh position={[0, 0.22, 0]} scale={[0.14, 0.32, 0.14]}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#ff8a2a" /></mesh>
        <mesh position={[0, 0.17, 0]} scale={[0.07, 0.18, 0.07]}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#fff1b8" /></mesh>
      </group>
      <pointLight position={[0, 1.5, 0.4]} intensity={2} distance={4} color="#ffb060" />
    </>
  );
}

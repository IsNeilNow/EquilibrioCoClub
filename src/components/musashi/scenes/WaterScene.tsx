import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { cycle } from "@/components/ambient/scrollTracker";
import type { SceneTone } from "../sceneTone";

const moonColor = "#f4e8c4";

/** El agua que rodea la piedra; con `moon`, la luna reflejada por igual en toda el agua. */
export function WaterScene({ tone, moon = false }: { tone: SceneTone; moon?: boolean }) {
  const ripples = useRef<THREE.Group>(null);
  const reflection = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    ripples.current?.children.forEach((ripple, index) => {
      const progress = cycle(time + index * 1.1, 3.3);
      ripple.scale.setScalar(0.3 + progress * 2.4);
      ((ripple as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - progress) * 0.8;
    });
    reflection.current?.scale.set(1 + Math.sin(time * 3) * 0.12, 1, 0.35 + Math.sin(time * 2.3) * 0.06);
  });
  const rippleCenter: [number, number, number] = moon ? [0.3, 0.02, -0.5] : [0.1, 0.02, 0];
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.6, 48]} /><meshToonMaterial color={moon ? "#26364a" : "#3f6a7a"} /></mesh>
      {moon ? (
        <>
          <mesh position={[0.4, 2.1, -2.2]}><sphereGeometry args={[0.38, 24, 16]} /><meshBasicMaterial color={moonColor} /></mesh>
          <mesh ref={reflection} position={rippleCenter} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.36, 32]} /><meshBasicMaterial color={moonColor} transparent opacity={0.7} /></mesh>
        </>
      ) : (
        <mesh position={[0.1, 0.12, 0]} scale={[1, 0.6, 0.8]}><dodecahedronGeometry args={[0.38, 0]} /><meshToonMaterial color={tone.cloth} /></mesh>
      )}
      <group ref={ripples} position={rippleCenter}>
        {[0, 1, 2].map((index) => (
          <mesh key={index} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.36, 0.4, 48]} /><meshBasicMaterial color="#e9f2f2" transparent depthWrite={false} /></mesh>
        ))}
      </group>
    </>
  );
}

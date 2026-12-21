import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { cycle, smoothStep } from "@/components/ambient/scrollTracker";
import type { SceneTone } from "../sceneTone";

const bowlProfile: [number, number][] = [[0.05, 0], [0.38, 0.02], [0.55, 0.25], [0.62, 0.5], [0.58, 0.5], [0.5, 0.28], [0.05, 0.08]];
const belongings: [number, number][] = [[-1.3, 0.3], [1.3, -0.2], [-0.9, -0.9], [1, 0.8]];

/** Un cuenco sencillo basta; las posesiones se desvanecen. */
export function BowlScene({ tone }: { tone: SceneTone }) {
  const items = useRef<THREE.Group>(null);
  const steam = useRef<THREE.Group>(null);
  const bowl = useMemo(() => new THREE.LatheGeometry(bowlProfile.map(([x, y]) => new THREE.Vector2(x, y)), 32), []);
  useEffect(() => () => bowl.dispose(), [bowl]);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const progress = cycle(time, 5);
    const fade = smoothStep(0.25, 0.65, progress) * (1 - smoothStep(0.88, 1, progress));
    items.current?.children.forEach((item, index) => {
      item.scale.setScalar(Math.max(0.001, 1 - fade));
      item.position.y = 0.2 + fade * (1 + index * 0.2);
      item.rotation.y = time * 0.6 + index;
    });
    steam.current?.children.forEach((puff, index) => {
      const rise = cycle(time * 0.6 + index * 0.33, 1);
      puff.position.set(Math.sin(rise * 6 + index) * 0.12, 0.7 + rise * 1.1, 0);
      puff.scale.setScalar(0.08 + rise * 0.14);
      ((puff as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - rise) * 0.45;
    });
  });
  return (
    <>
      <mesh geometry={bowl}><meshToonMaterial color={tone.accent} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.42, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.52, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color="#f6f1e6" /></mesh>
      <group position={[0.15, 0.53, 0.15]} rotation={[0, 0, -0.35]}>
        {[-0.03, 0.03].map((z) => (
          <mesh key={z} position={[0.3, 0.1, z]} rotation={[0, 0, 1.2]}><cylinderGeometry args={[0.012, 0.012, 0.85, 6]} /><meshToonMaterial color="#5a3d28" /></mesh>
        ))}
      </group>
      <group ref={steam}>
        {[0, 1, 2].map((index) => (
          <mesh key={index}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>
        ))}
      </group>
      <group ref={items}>
        {belongings.map(([x, z], index) => (
          <mesh key={`${x}${z}`} position={[x, 0.2, z]}>
            {index % 2 ? <cylinderGeometry args={[0.18, 0.18, 0.05, 16]} /> : <boxGeometry args={[0.32, 0.32, 0.32]} />}
            <meshToonMaterial color={index % 2 ? "#d9b04a" : tone.cloth} />
          </mesh>
        ))}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.2, 40]} /><meshToonMaterial color={tone.paper} /></mesh>
    </>
  );
}

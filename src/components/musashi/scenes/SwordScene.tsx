import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { cycle, smoothStep } from "@/components/ambient/scrollTracker";
import { Samurai } from "../Samurai";
import type { SceneTone } from "../sceneTone";

const period = 3.4;

/** Corte decidido sobre un bambú: con una espada, con dos (Niten Ichi-ryū) o con el remo de Ganryū-jima. */
export function SwordScene({ tone, twoSwords = false, woodenBlade = false }: { tone: SceneTone; twoSwords?: boolean; woodenBlade?: boolean }) {
  const trail = useRef<THREE.Mesh>(null);
  const cutTop = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const progress = cycle(clock.elapsedTime, period);
    const cut = smoothStep(0.34, 0.44, progress);
    if (trail.current) {
      (trail.current.material as THREE.MeshBasicMaterial).opacity = cut > 0 && cut < 1 ? 0.85 : Math.max(0, 0.85 - (progress - 0.44) * 4);
      trail.current.visible = progress > 0.34;
    }
    if (cutTop.current) {
      const fall = Math.max(0, progress - 0.45);
      cutTop.current.position.set(0.02 + fall * 0.7, 0.62 - fall * fall * 3.2, 0);
      cutTop.current.rotation.z = -fall * 2.4;
      cutTop.current.visible = progress < 0.95;
    }
  });
  return (
    <>
      <Samurai
        tone={tone}
        twoSwords={twoSwords}
        woodenBlade={woodenBlade}
        position={[-0.55, 0, 0]}
        animate={(time, parts) => {
          const progress = cycle(time, period);
          const raise = smoothStep(0.05, 0.3, progress) * (1 - smoothStep(0.34, 0.44, progress));
          const strike = smoothStep(0.34, 0.44, progress) * (1 - smoothStep(0.75, 0.98, progress));
          parts.root.rotation.y = Math.PI / 2 - 0.55;
          parts.rightArm.rotation.x = -0.25 - raise * 2.6 - strike * 1.05;
          parts.leftArm.rotation.x = twoSwords ? -0.3 - strike * 2.2 - raise * 0.4 : -0.2 - raise * 2.5 - strike * 1.0;
          parts.leftArm.rotation.z = twoSwords ? strike * 0.5 : 0.25;
          parts.torso.rotation.x = strike * 0.28 - raise * 0.06;
          parts.rightLeg.rotation.x = -strike * 0.35;
          parts.leftLeg.rotation.x = strike * 0.25;
          parts.root.position.x = -0.55 + strike * 0.18;
        }}
      />
      <mesh ref={trail} position={[-0.25, 1.35, 0.05]} rotation={[0, 0, -0.2]}>
        <ringGeometry args={[0.95, 1.25, 40, 1, -0.6, 2.2]} />
        <meshBasicMaterial color={tone.accent} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <group position={[0.95, 0, 0]}>
        <mesh position={[0, 0.31, 0]}><cylinderGeometry args={[0.06, 0.07, 0.62, 10]} /><meshToonMaterial color="#6f8a4a" /></mesh>
        <group ref={cutTop}>
          <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.055, 0.06, 0.8, 10]} /><meshToonMaterial color="#7f9b55" /></mesh>
        </group>
      </group>
    </>
  );
}

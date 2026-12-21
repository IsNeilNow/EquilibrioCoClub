import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import type { SceneTone } from "./sceneTone";

export type SamuraiParts = {
  root: THREE.Group;
  torso: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  rightLeg: THREE.Group;
  leftLeg: THREE.Group;
};

type SamuraiProps = {
  tone: SceneTone;
  twoSwords?: boolean;
  woodenBlade?: boolean;
  animate: (time: number, parts: SamuraiParts) => void;
  position?: [number, number, number];
  scale?: number;
};

const hairColor = "#1b1512";
const woodColor = "#8a5a32";

function Sword({ length, bladeColor, tone }: { length: number; bladeColor: string; tone: SceneTone }) {
  return (
    <group position={[0, -0.58, 0]}>
      <mesh position={[0, -0.08, 0]}><cylinderGeometry args={[0.022, 0.022, 0.2, 8]} /><meshToonMaterial color={tone.ink} /></mesh>
      <mesh position={[0, -0.19, 0]}><cylinderGeometry args={[0.06, 0.06, 0.015, 16]} /><meshToonMaterial color={tone.accent} /></mesh>
      <mesh position={[0, -0.2 - length / 2, 0]} rotation={[0.04, 0, 0]}><boxGeometry args={[0.018, length, 0.045]} /><meshToonMaterial color={bladeColor} /></mesh>
    </group>
  );
}

export function Samurai({ tone, twoSwords = false, woodenBlade = false, animate, position = [0, 0, 0], scale = 1 }: SamuraiProps) {
  const parts = useRef<Partial<SamuraiParts>>({});
  const bind = (key: keyof SamuraiParts) => (node: THREE.Group | null) => void (parts.current[key] = node ?? undefined);
  useFrame(({ clock }) => {
    const { root, torso, rightArm, leftArm, rightLeg, leftLeg } = parts.current;
    if (root && torso && rightArm && leftArm && rightLeg && leftLeg) animate(clock.elapsedTime, { root, torso, rightArm, leftArm, rightLeg, leftLeg });
  });
  const bladeColor = woodenBlade ? woodColor : tone.steel;
  return (
    <group ref={bind("root")} position={position} scale={scale}>
      {(["rightLeg", "leftLeg"] as const).map((key, index) => (
        <group key={key} ref={bind(key)} position={[index ? -0.1 : 0.1, 0.86, 0]}>
          <mesh position={[0, -0.42, 0]}><cylinderGeometry args={[0.13, 0.21, 0.84, 10]} /><meshToonMaterial color={tone.cloth} /></mesh>
          <mesh position={[0, -0.84, 0.06]}><boxGeometry args={[0.1, 0.05, 0.22]} /><meshToonMaterial color={tone.ink} /></mesh>
        </group>
      ))}
      <group ref={bind("torso")} position={[0, 0.86, 0]}>
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.2, 0.19, 0.62, 12]} /><meshToonMaterial color={tone.ink} /></mesh>
        <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.205, 0.205, 0.09, 12]} /><meshToonMaterial color={tone.accent} /></mesh>
        <mesh position={[0, 0.58, 0]}><boxGeometry args={[0.66, 0.07, 0.26]} /><meshToonMaterial color={tone.cloth} /></mesh>
        <mesh position={[0, 0.66, 0]}><cylinderGeometry args={[0.05, 0.055, 0.1, 8]} /><meshToonMaterial color={tone.skin} /></mesh>
        <mesh position={[0, 0.8, 0.01]}><sphereGeometry args={[0.13, 16, 12]} /><meshToonMaterial color={tone.skin} /></mesh>
        <mesh position={[0, 0.86, -0.03]} scale={[1.04, 0.8, 1.04]}><sphereGeometry args={[0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={hairColor} /></mesh>
        <mesh position={[0, 0.95, -0.02]} rotation={[1.3, 0, 0]}><cylinderGeometry args={[0.025, 0.03, 0.14, 8]} /><meshToonMaterial color={hairColor} /></mesh>
        <mesh position={[-0.2, 0.06, 0.05]} rotation={[0.2, 0, 1.25]}><cylinderGeometry args={[0.025, 0.025, 0.9, 8]} /><meshToonMaterial color={hairColor} /></mesh>
        {([["rightArm", 1], ["leftArm", -1]] as const).map(([key, side]) => (
          <group key={key} ref={bind(key)} position={[side * 0.27, 0.55, 0]}>
            <mesh position={[0, -0.27, 0]}><cylinderGeometry args={[0.075, 0.1, 0.54, 10]} /><meshToonMaterial color={tone.ink} /></mesh>
            <mesh position={[0, -0.57, 0]}><sphereGeometry args={[0.05, 10, 8]} /><meshToonMaterial color={tone.skin} /></mesh>
            {(side === 1 || twoSwords) && <Sword length={side === 1 ? 0.85 : 0.5} bladeColor={bladeColor} tone={tone} />}
          </group>
        ))}
      </group>
    </group>
  );
}

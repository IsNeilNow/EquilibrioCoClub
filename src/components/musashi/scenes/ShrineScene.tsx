import { cycle, smoothStep } from "@/components/ambient/scrollTracker";
import { Samurai } from "../Samurai";
import type { SceneTone } from "../sceneTone";

/** Reverencia ante el torii: respeto sin pedir ayuda, honor por encima del cuerpo. */
export function ShrineScene({ tone }: { tone: SceneTone }) {
  return (
    <>
      <group position={[0.75, 0, -0.6]}>
        {[-0.55, 0.55].map((x) => (
          <mesh key={x} position={[x, 0.85, 0]}><cylinderGeometry args={[0.06, 0.07, 1.7, 10]} /><meshToonMaterial color={tone.accent} /></mesh>
        ))}
        <mesh position={[0, 1.72, 0]}><boxGeometry args={[1.6, 0.1, 0.14]} /><meshToonMaterial color={tone.ink} /></mesh>
        <mesh position={[0, 1.5, 0]}><boxGeometry args={[1.3, 0.07, 0.1]} /><meshToonMaterial color={tone.accent} /></mesh>
      </group>
      <Samurai
        tone={tone}
        position={[-0.6, 0, 0.3]}
        animate={(time, parts) => {
          const progress = cycle(time, 4);
          const bow = smoothStep(0.15, 0.35, progress) * (1 - smoothStep(0.6, 0.8, progress));
          parts.root.rotation.y = Math.PI / 2 - 0.35;
          parts.torso.rotation.x = bow * 0.75;
          parts.rightArm.rotation.x = -0.1 - bow * 0.35;
          parts.leftArm.rotation.x = -0.1 - bow * 0.35;
          parts.rightArm.rotation.z = 0.08;
          parts.leftArm.rotation.z = -0.08;
        }}
      />
    </>
  );
}

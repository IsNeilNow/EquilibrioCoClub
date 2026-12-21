import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { cycle } from "@/components/ambient/scrollTracker";
import { Samurai } from "../Samurai";
import type { SceneTone } from "../sceneTone";

const petalCount = 24;
const blossoms: [number, number][] = [[-1.2, 2.2], [-0.5, 2.1], [0.2, 2.25], [0.8, 1.98], [-0.1, 2.05], [1.05, 1.86]];

/** Pétalos que se sueltan de la rama sin lamento. */
export function BlossomScene({ tone }: { tone: SceneTone }) {
  const petals = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const branch = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([new THREE.Vector3(-2, 2.4, 0), new THREE.Vector3(-0.8, 2.1, 0.1), new THREE.Vector3(0.2, 2.2, 0), new THREE.Vector3(1.1, 1.85, 0.1)]),
        30,
        0.05,
        6,
      ),
    [],
  );
  useEffect(() => () => branch.dispose(), [branch]);
  useFrame(({ clock }) => {
    const mesh = petals.current;
    if (!mesh) return;
    for (let index = 0; index < petalCount; index += 1) {
      const progress = cycle(clock.elapsedTime * 0.8 + index * 0.37, 4);
      const [x, y] = blossoms[index % blossoms.length]!;
      dummy.position.set(x + progress * 1.2 + Math.sin(progress * 9 + index) * 0.25, y - progress * 2.2, Math.cos(progress * 7 + index) * 0.4);
      dummy.rotation.set(progress * 8 + index, progress * 5, index);
      dummy.scale.setScalar(progress < 0.92 ? 1 : (1 - progress) * 12);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <mesh geometry={branch}><meshToonMaterial color="#3a2a22" /></mesh>
      {blossoms.map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x, y - 0.05, 0.08]}><sphereGeometry args={[0.1, 10, 8]} /><meshToonMaterial color="#f0b9c3" /></mesh>
      ))}
      <instancedMesh ref={petals} args={[undefined, undefined, petalCount]}>
        <circleGeometry args={[0.05, 6]} />
        <meshBasicMaterial color="#f2a9b8" side={THREE.DoubleSide} />
      </instancedMesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2, 40]} /><meshToonMaterial color={tone.paper} /></mesh>
      <Samurai
        tone={tone}
        scale={0.7}
        position={[0.2, 0, 0.3]}
        animate={(time, parts) => {
          parts.root.rotation.y = -0.3;
          parts.torso.rotation.x = -0.12 + Math.sin(time * 0.8) * 0.02;
          parts.rightArm.rotation.x = -0.1;
          parts.leftArm.rotation.x = -0.1;
        }}
      />
    </>
  );
}

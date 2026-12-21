import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { viewExtent } from "./creaturePath";

const formation = [
  [0, 0, 0],
  [-0.9, -0.45, -0.4],
  [-0.9, 0.45, 0.3],
  [-1.8, -0.9, -0.8],
  [-1.8, 0.9, 0.5],
] as const;

type CraneMaterials = { feather: THREE.Material; ink: THREE.Material; crown: THREE.Material };

function Crane({ craneRef, wingRefs, materials }: { craneRef: (node: THREE.Group | null) => void; wingRefs: (side: number) => (node: THREE.Group | null) => void; materials: CraneMaterials }) {
  return (
    <group ref={craneRef}>
      <group rotation-x={-1}>
        <mesh material={materials.feather} scale={[0.28, 0.1, 0.1]}><sphereGeometry args={[1, 12, 8]} /></mesh>
        <mesh material={materials.ink} position={[0.42, 0.02, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[0.025, 0.36, 0.025]}><cylinderGeometry args={[1, 1, 1, 6]} /></mesh>
        <mesh material={materials.feather} position={[0.62, 0.03, 0]} scale={[0.06, 0.05, 0.05]}><sphereGeometry args={[1, 10, 8]} /></mesh>
        <mesh material={materials.crown} position={[0.62, 0.07, 0]} scale={0.025}><sphereGeometry args={[1, 8, 6]} /></mesh>
        <mesh material={materials.ink} position={[0.73, 0.02, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.015, 0.16, 5]} /></mesh>
        {[1, -1].map((side) => (
          <mesh key={`leg${side}`} material={materials.ink} position={[-0.48, -0.02, side * 0.03]} rotation={[0, 0, Math.PI / 2]} scale={[0.01, 0.42, 0.01]}>
            <cylinderGeometry args={[1, 1, 1, 4]} />
          </mesh>
        ))}
        <mesh material={materials.ink} position={[-0.3, 0.02, 0]} scale={[0.1, 0.05, 0.08]}><sphereGeometry args={[1, 8, 6]} /></mesh>
        {[1, -1].map((side, index) => (
          <group key={side} ref={wingRefs(index)} position={[0.02, 0.04, side * 0.08]}>
            <mesh material={materials.feather} position={[0, 0, side * 0.3]} scale={[0.17, 0.02, 0.32]}><sphereGeometry args={[1, 10, 6]} /></mesh>
            <mesh material={materials.ink} position={[-0.08, 0, side * 0.62]} scale={[0.12, 0.018, 0.12]}><sphereGeometry args={[1, 8, 6]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function CraneFlock({ light }: { light: boolean }) {
  const { size, camera } = useThree();
  const cranes = useRef<(THREE.Group | null)[]>([]);
  const wings = useRef<(THREE.Group | null)[]>([]);
  const materials = useMemo(
    () => ({
      feather: new THREE.MeshToonMaterial({ transparent: true, opacity: 0.9 }),
      ink: new THREE.MeshToonMaterial({ color: "#16120f", transparent: true, opacity: 0.9 }),
      crown: new THREE.MeshBasicMaterial({ color: "#d0302a" }),
    }),
    [],
  );
  useEffect(() => {
    materials.feather.color.set(light ? "#fbf7ee" : "#ece5d6");
  }, [light, materials]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

  useFrame(({ clock }, frameDelta) => {
    const delta = Math.min(frameDelta, 1 / 20);
    const time = clock.elapsedTime;
    const extent = viewExtent(camera, 11.5, size.width / size.height);
    const scale = size.width < 720 ? 0.6 : 1;
    const span = extent.width * 2 + 6;
    const lead = ((time * 0.55 + span * 0.35) % span) - extent.width - 3;
    const altitude = extent.height * (0.28 + Math.sin(time * 0.07) * 0.14);
    cranes.current.forEach((crane, index) => {
      if (!crane) return;
      const [dx, dy, dz] = formation[index]!;
      crane.position.set(lead + dx * scale * 1.1, altitude + dy * scale + Math.sin(time * 0.8 + index) * 0.12, -2.5 + dz);
      crane.rotation.z = Math.sin(time * 0.5 + index) * 0.06;
      crane.scale.setScalar(scale * 1.2);
    });
    wings.current.forEach((wing, index) => {
      if (!wing) return;
      const crane = index >> 1;
      const flap = Math.sin(time * 3.2 + crane * 0.7) * 0.7 + 0.15;
      wing.rotation.x = index % 2 ? -flap : flap;
    });
  });

  return (
    <group>
      <ambientLight intensity={1.5} />
      <directionalLight position={[-2, 5, 6]} intensity={1.6} />
      {formation.map((_, index) => (
        <Crane
          key={index}
          craneRef={(node) => void (cranes.current[index] = node)}
          wingRefs={(side) => (node) => void (wings.current[index * 2 + side] = node)}
          materials={materials}
        />
      ))}
    </group>
  );
}

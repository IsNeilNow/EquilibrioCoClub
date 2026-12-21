import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createScrollTracker, smoothStep } from "../scrollTracker";
import { viewExtent } from "./creaturePath";
import { taegeukHalf } from "@/lib/three/taegeukGeometry";

/** Trigramas de la bandera: líneas de arriba abajo (true = entera). */
const flagTrigrams = [
  { name: "geon", lines: [true, true, true], angle: (3 * Math.PI) / 4 },
  { name: "gam", lines: [false, true, false], angle: Math.PI / 4 },
  { name: "ri", lines: [true, false, true], angle: (-3 * Math.PI) / 4 },
  { name: "gon", lines: [false, false, false], angle: -Math.PI / 4 },
];

const flagTilt = -0.588;

function Trigram({ lines, material, groupRef }: { lines: boolean[]; material: THREE.Material; groupRef: (node: THREE.Group | null) => void }) {
  return (
    <group ref={groupRef}>
      {lines.flatMap((whole, row) =>
        (whole ? [0] : [-0.27, 0.27]).map((x) => (
          <mesh key={`${row}${x}`} material={material} position={[x, (1 - row) * 0.2, 0]}>
            <boxGeometry args={[whole ? 1 : 0.44, 0.13, 0.08]} />
          </mesh>
        )),
      )}
    </group>
  );
}

export function TaegeukgiEmblem({ light }: { light: boolean }) {
  const { size, camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const disc = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const trigrams = useRef<(THREE.Group | null)[]>([]);
  const scroll = useMemo(createScrollTracker, []);
  const geometries = useMemo(() => ({ red: taegeukHalf(true), blue: taegeukHalf(false) }), []);
  const materials = useMemo(
    () => ({
      red: new THREE.MeshToonMaterial({ color: "#cd2e3a", transparent: true }),
      blue: new THREE.MeshToonMaterial({ color: "#0047a0", transparent: true }),
      bars: new THREE.MeshToonMaterial({ transparent: true }),
      halo: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.25, depthWrite: false }),
    }),
    [],
  );
  useEffect(() => {
    materials.bars.color.set(light ? "#1b1714" : "#efe6d4");
    materials.halo.color.set(light ? "#ffffff" : "#f4ead6");
    const opacity = light ? 0.5 : 0.62;
    materials.red.opacity = materials.blue.opacity = opacity;
    materials.bars.opacity = light ? 0.55 : 0.5;
  }, [light, materials]);
  useEffect(() => () => {
    Object.values(geometries).forEach((geometry) => geometry.dispose());
    Object.values(materials).forEach((material) => material.dispose());
  }, [geometries, materials]);

  useFrame(({ clock }, frameDelta) => {
    const delta = Math.min(frameDelta, 1 / 20);
    const time = clock.elapsedTime;
    scroll.update(delta, 2.5);
    const extent = viewExtent(camera, 11, size.width / size.height);
    const size3d = Math.min(extent.height * 0.27, extent.width * 0.3);
    const group = root.current;
    if (group) {
      group.position.set(0, -scroll.smoothProgress * extent.height * 0.15, -2);
      group.scale.setScalar(size3d);
      group.rotation.z = scroll.smoothProgress * Math.PI * 2 + time * 0.04;
    }
    const assembled = smoothStep(0, 1, Math.min(time / 2.5, 1));
    disc.current?.rotation.set(Math.sin(time * 0.4) * 0.12, Math.sin(time * 0.3) * 0.15, flagTilt);
    halo.current?.scale.setScalar(1.25 + Math.sin(time * 1.6) * 0.03 + Math.min(scroll.speed / 5000, 0.15));
    trigrams.current.forEach((trigram, index) => {
      if (!trigram) return;
      const { angle } = flagTrigrams[index]!;
      const orbit = angle + flagTilt + (1 - assembled) * (index + 1.5);
      const radius = 1.62 + (1 - assembled) * 0.6;
      trigram.position.set(Math.cos(orbit) * radius, Math.sin(orbit) * radius, Math.sin(time + index) * 0.05);
      trigram.rotation.set(0, 0, orbit - Math.PI / 2);
      trigram.scale.setScalar(0.5);
    });
  });

  return (
    <group ref={root}>
      <ambientLight intensity={1.4} />
      <directionalLight position={[2, 4, 6]} intensity={2} />
      <mesh ref={halo} position-z={-0.3} material={materials.halo}>
        <ringGeometry args={[1.02, 1.1, 64]} />
      </mesh>
      <group ref={disc}>
        <mesh geometry={geometries.red} material={materials.red} position-z={-0.06} />
        <mesh geometry={geometries.blue} material={materials.blue} position-z={-0.06} />
      </group>
      {flagTrigrams.map((trigram, index) => (
        <Trigram key={trigram.name} lines={trigram.lines} material={materials.bars} groupRef={(node) => void (trigrams.current[index] = node)} />
      ))}
    </group>
  );
}

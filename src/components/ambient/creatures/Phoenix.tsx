import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createFireParticles } from "../fireParticles";
import { sampleTrail, trailTangent, viewExtent } from "./creaturePath";

const plumeCount = 3;
const plumeSegments = 18;
const fireCount = 200;

const phoenixTones = {
  dark: { body: "#d9442b", wing: "#f2a43a", tip: "#7a1a13", plume: "#f0c24a", eye: "#fff0b0" },
  light: { body: "#a8331f", wing: "#c8781f", tip: "#3a2a24", plume: "#b8892a", eye: "#2a1f1b" },
};

function Wing({ side, wingRef, material, tipMaterial }: { side: 1 | -1; wingRef: (node: THREE.Group | null) => void; material: THREE.Material; tipMaterial: THREE.Material }) {
  return (
    <group ref={wingRef} position={[0, 0.06, side * 0.12]}>
      {[0, 1, 2, 3, 4].map((feather) => (
        <mesh
          key={feather}
          material={feather > 2 ? tipMaterial : material}
          position={[-0.12 * feather, 0, side * (0.35 + feather * 0.05)]}
          rotation={[0, side * (0.25 + feather * 0.18), 0]}
          scale={[0.16, 0.025, 0.42 - feather * 0.03]}
        >
          <sphereGeometry args={[1, 10, 6]} />
        </mesh>
      ))}
    </group>
  );
}

export function Phoenix({ light }: { light: boolean }) {
  const { size, camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const bird = useRef<THREE.Group>(null);
  const wings = useRef<(THREE.Group | null)[]>([]);
  const plumes = useRef<THREE.InstancedMesh>(null);
  const fire = useMemo(() => createFireParticles(fireCount, { hot: "#fff6c0", mid: "#ffb02e", cold: "#9a2a10" }), []);
  const materials = useMemo(
    () => ({
      body: new THREE.MeshToonMaterial({ transparent: true, opacity: 0.85 }),
      wing: new THREE.MeshToonMaterial({ transparent: true, opacity: 0.85 }),
      tip: new THREE.MeshToonMaterial({ transparent: true, opacity: 0.85 }),
      plume: new THREE.MeshToonMaterial({ transparent: true, opacity: 0.8 }),
      eye: new THREE.MeshBasicMaterial(),
    }),
    [],
  );
  const scratch = useMemo(
    () => ({
      trail: Array.from({ length: plumeSegments * 2 }, () => new THREE.Vector3()),
      buffer: [new THREE.Vector3(), new THREE.Vector3()],
      tangent: new THREE.Vector3(),
      offset: new THREE.Vector3(),
      rotation: new THREE.Quaternion(),
      matrix: new THREE.Matrix4(),
      scale: new THREE.Vector3(),
      axisX: new THREE.Vector3(1, 0, 0),
      state: { pending: 0 },
    }),
    [],
  );

  useEffect(() => {
    const tone = light ? phoenixTones.light : phoenixTones.dark;
    materials.body.color.set(tone.body);
    materials.wing.color.set(tone.wing);
    materials.tip.color.set(tone.tip);
    materials.plume.color.set(tone.plume);
    materials.eye.color.set(tone.eye);
    fire.setLight(light);
  }, [light, materials, fire]);
  useEffect(() => () => {
    Object.values(materials).forEach((material) => material.dispose());
    fire.dispose();
  }, [materials, fire]);

  useFrame(({ clock }, frameDelta) => {
    const delta = Math.min(frameDelta, 1 / 20);
    const time = clock.elapsedTime;
    const scale = size.width < 720 ? 0.6 : 1;
    root.current?.scale.setScalar(scale);
    const extent = viewExtent(camera, 11, size.width / size.height);
    const width = extent.width / scale;
    const height = extent.height / scale;
    const path = (u: number, out: THREE.Vector3) =>
      out.set(width * 0.82 * Math.sin(u * 0.8 + 0.6), height * 0.42 * Math.sin(u * 1.3) + height * 0.12 + Math.sin(time * 0.06) * height * 0.12, -2 + Math.sin(u) * 0.6);
    const headU = time * 0.15;
    const { trail, tangent, offset, rotation, matrix } = scratch;
    const count = sampleTrail(path, headU, plumeSegments * 2, 0.11, trail, scratch.buffer);
    trailTangent(trail, count, 0, tangent);

    const flap = Math.sin(time * 5.5);
    const body = bird.current;
    if (body) {
      body.position.copy(trail[0]!);
      body.rotation.set(0, 0, Math.atan2(tangent.y, tangent.x));
      body.scale.set(1, tangent.x >= 0 ? 1 : -1, 1);
      body.position.y += flap * 0.05;
    }
    wings.current.forEach((wing, side) => {
      if (wing) wing.rotation.x = (side ? -1 : 1) * (flap * 0.75 + 0.1);
    });

    const plumeMesh = plumes.current;
    if (plumeMesh) {
      let instance = 0;
      for (let plume = 0; plume < plumeCount; plume += 1) {
        const spread = (plume - 1) * 0.12;
        for (let segment = 0; segment < plumeSegments; segment += 1) {
          const index = Math.min(count - 1, 2 + segment);
          trailTangent(trail, count, index, tangent);
          const along = segment / (plumeSegments - 1);
          offset.set(-tangent.y, tangent.x, 0).multiplyScalar(spread * (0.4 + along * 2.4) + Math.sin(time * 3 + segment * 0.5 + plume) * 0.05 * along);
          rotation.setFromUnitVectors(scratch.axisX, tangent);
          const eye = segment === plumeSegments - 1 ? 2.2 : 1;
          scratch.scale.set(0.12 * eye, 0.035 * (1 - along * 0.4) * eye, 0.05 * eye);
          plumeMesh.setMatrixAt(instance, matrix.compose(offset.add(trail[index]!), rotation, scratch.scale));
          instance += 1;
        }
      }
      plumeMesh.instanceMatrix.needsUpdate = true;
      if (Math.random() < delta * 22) {
        const tip = trail[Math.min(count - 1, plumeSegments)]!;
        fire.emit(tip, (Math.random() - 0.5) * 0.5, 0.3 + Math.random() * 0.6, 0, 0.25 + Math.random() * 0.25);
      }
    }
    scratch.state.pending += (Math.sin(time * 0.7) > 0.7 ? 0.5 : 0) * 90 * delta;
    while (scratch.state.pending >= 1) {
      scratch.state.pending -= 1;
      fire.emit(trail[0]!, -tangent.x * 1.5 + (Math.random() - 0.5), -tangent.y * 1.5 + (Math.random() - 0.5), 0, 0.35 + Math.random() * 0.3);
    }
    fire.update(delta, 1.2);
  });

  return (
    <group ref={root}>
      <ambientLight intensity={light ? 1.6 : 1.3} />
      <directionalLight position={[-3, 5, 6]} intensity={light ? 1.4 : 2.2} />
      <group ref={bird}>
        <group rotation-x={-0.9}>
        <mesh material={materials.body} scale={[0.32, 0.13, 0.13]}><sphereGeometry args={[1, 16, 10]} /></mesh>
        <mesh material={materials.body} position={[0.36, 0.1, 0]} rotation={[0, 0, -0.6]} scale={[0.07, 0.2, 0.07]}><sphereGeometry args={[1, 10, 8]} /></mesh>
        <mesh material={materials.body} position={[0.48, 0.25, 0]} scale={[0.1, 0.08, 0.08]}><sphereGeometry args={[1, 12, 8]} /></mesh>
        <mesh material={materials.tip} position={[0.6, 0.24, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.03, 0.12, 6]} /></mesh>
        {[1, -1].map((side) => (
          <mesh key={side} material={materials.eye} position={[0.52, 0.27, side * 0.06]} scale={0.018}><sphereGeometry args={[1, 8, 6]} /></mesh>
        ))}
        {[0, 1, 2].map((crest) => (
          <mesh key={crest} material={materials.wing} position={[0.42 - crest * 0.04, 0.33 + crest * 0.02, 0]} rotation={[0, 0, 0.6 + crest * 0.35]}>
            <coneGeometry args={[0.015, 0.18, 5]} />
          </mesh>
        ))}
        {([1, -1] as const).map((side, index) => (
          <Wing key={side} side={side} wingRef={(node) => void (wings.current[index] = node)} material={materials.wing} tipMaterial={materials.tip} />
        ))}
        </group>
      </group>
      <instancedMesh ref={plumes} args={[undefined, materials.plume, plumeCount * plumeSegments]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
      <primitive object={fire.points} />
    </group>
  );
}

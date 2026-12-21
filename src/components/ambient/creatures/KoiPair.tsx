import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { sampleTrail, trailTangent, viewExtent } from "./creaturePath";

const segmentCount = 16;
const segmentSpacing = 0.13;

/** Kohaku (blanco y rojo) y Ogon (dorado y tinta): la leyenda del koi que remonta la cascada y se vuelve dragón. */
const koiPatterns = [
  { base: "#f4efe6", spot: "#d2402d", fin: "#f7e7dc" },
  { base: "#e8b13a", spot: "#1e1713", fin: "#f2d27a" },
];

function KoiFish({ index, light }: { index: number; light: boolean }) {
  const { size, camera } = useThree();
  const body = useRef<THREE.InstancedMesh>(null);
  const head = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  const fins = useRef<(THREE.Mesh | null)[]>([]);
  const pattern = koiPatterns[index]!;
  const materials = useMemo(
    () => ({
      body: new THREE.MeshToonMaterial({ transparent: true, opacity: 0.85 }),
      fin: new THREE.MeshToonMaterial({ color: pattern.fin, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
      eye: new THREE.MeshBasicMaterial({ color: "#111" }),
    }),
    [pattern.fin],
  );
  const scratch = useMemo(
    () => ({
      points: Array.from({ length: segmentCount }, () => new THREE.Vector3()),
      buffer: [new THREE.Vector3(), new THREE.Vector3()],
      tangent: new THREE.Vector3(),
      rotation: new THREE.Quaternion(),
      matrix: new THREE.Matrix4(),
      scale: new THREE.Vector3(),
      axisX: new THREE.Vector3(1, 0, 0),
    }),
    [],
  );

  useEffect(() => {
    const mesh = body.current;
    if (!mesh) return;
    const base = new THREE.Color(pattern.base);
    const spot = new THREE.Color(pattern.spot);
    if (light) base.multiplyScalar(0.92);
    for (let segment = 0; segment < segmentCount; segment += 1) {
      const spotted = Math.sin(segment * 1.9 + index * 2.3) > 0.25 || segment === 1;
      mesh.setColorAt(segment, spotted ? spot : base);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    materials.body.needsUpdate = true;
  }, [index, light, pattern, materials]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

  useFrame(({ clock }, frameDelta) => {
    const delta = Math.min(frameDelta, 1 / 20);
    const time = clock.elapsedTime;
    const extent = viewExtent(camera, 11.2, size.width / size.height);
    const mobile = size.width < 720;
    const width = extent.width * (mobile ? 0.8 : 0.62);
    const height = extent.height * 0.62;
    const offset = index * Math.PI;
    const path = (u: number, out: THREE.Vector3) =>
      out.set(width * Math.sin(u + offset), height * Math.sin(2 * u + offset) * 0.5 + Math.sin(time * 0.05 + offset) * height * 0.3, -2.2 + Math.cos(u) * 0.4);
    const headU = time * 0.2;
    const { points, tangent, rotation, matrix, scale, axisX } = scratch;
    const count = sampleTrail(path, headU, segmentCount, segmentSpacing, points, scratch.buffer);
    const growth = (mobile ? 0.7 : 1) * 1.15;
    const mesh = body.current;
    if (mesh) {
      for (let segment = 0; segment < count; segment += 1) {
        trailTangent(points, count, segment, tangent);
        const along = segment / (segmentCount - 1);
        const radius = (0.26 * Math.sin(Math.PI * Math.min(1, 0.18 + along * 0.95)) + 0.04) * growth;
        const sway = Math.sin(time * 6 - segment * 0.6) * 0.06 * along;
        points[segment]!.x += -tangent.y * sway;
        points[segment]!.y += tangent.x * sway;
        rotation.setFromUnitVectors(axisX, tangent);
        mesh.setMatrixAt(segment, matrix.compose(points[segment]!, rotation, scale.set(radius * 1.4, radius * 0.92, radius)));
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    }
    trailTangent(points, count, 0, tangent);
    if (head.current) {
      head.current.position.copy(points[0]!);
      head.current.rotation.set(0, 0, Math.atan2(tangent.y, tangent.x));
      head.current.scale.setScalar(growth);
    }
    fins.current.forEach((fin, side) => {
      if (fin) fin.rotation.x = (side ? -1 : 1) * (0.6 + Math.sin(time * 5 + side) * 0.35);
    });
    if (tail.current && count > 1) {
      trailTangent(points, count, count - 1, tangent);
      tail.current.position.copy(points[count - 1]!);
      tail.current.rotation.set(0, 0, Math.atan2(tangent.y, tangent.x) + Math.sin(time * 6) * 0.35);
      tail.current.scale.setScalar(growth);
    }
  });

  return (
    <group>
      <instancedMesh ref={body} args={[undefined, materials.body, segmentCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 14, 10]} />
      </instancedMesh>
      <group ref={head}>
        {[1, -1].map((side) => (
          <mesh key={side} material={materials.eye} position={[0.12, 0.06, side * 0.12]} scale={0.025}>
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        ))}
        {[1, -1].map((side, finIndex) => (
          <mesh key={`fin${side}`} ref={(node) => void (fins.current[finIndex] = node)} material={materials.fin} position={[-0.08, -0.08, side * 0.14]} scale={[0.22, 0.02, 0.16]}>
            <sphereGeometry args={[1, 10, 6]} />
          </mesh>
        ))}
        {index === 1 &&
          [1, -1].map((side) => (
            <mesh key={`barbel${side}`} material={materials.fin} position={[0.2, -0.04, side * 0.05]} rotation={[0, 0, 2.2]} scale={[0.008, 0.14, 0.008]}>
              <cylinderGeometry args={[1, 1, 1, 5]} />
            </mesh>
          ))}
      </group>
      <group ref={tail}>
        {[1, -1].map((side) => (
          <mesh key={side} material={materials.fin} position={[-0.2, side * 0.1, 0]} rotation={[0, 0, side * 0.55]} scale={[0.26, 0.11, 0.02]}>
            <sphereGeometry args={[1, 10, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function KoiPair({ light }: { light: boolean }) {
  return (
    <group>
      <ambientLight intensity={1.5} />
      <directionalLight position={[-2, 4, 6]} intensity={1.8} />
      <KoiFish index={0} light={light} />
      <KoiFish index={1} light={light} />
    </group>
  );
}

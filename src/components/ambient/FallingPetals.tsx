import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const petalCount = 34;

const seeded = (index: number, salt: number) => Math.abs(Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453) % 1;

export function FallingPetals({ color = "#b5403a" }: { color?: string }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.09);
    shape.quadraticCurveTo(0.075, -0.01, 0.02, 0.09);
    shape.lineTo(0, 0.07);
    shape.lineTo(-0.02, 0.09);
    shape.quadraticCurveTo(-0.075, -0.01, 0, -0.09);
    return new THREE.ShapeGeometry(shape, 6);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const petals = useMemo(
    () =>
      Array.from({ length: petalCount }, (_, index) => ({
        x: seeded(index, 1) * 16 - 8,
        y: seeded(index, 2) * 9,
        z: seeded(index, 3) * -3,
        speed: 0.16 + seeded(index, 4) * 0.22,
        phase: seeded(index, 5) * 6,
        scale: 0.7 + seeded(index, 6) * 0.9,
      })),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const instances = mesh.current;
    if (!instances) return;
    const time = clock.elapsedTime;
    petals.forEach((petal, index) => {
      dummy.position.set(petal.x + Math.sin(time * 0.4 + petal.phase) * 0.7, 4.5 - ((petal.y + time * petal.speed) % 9), petal.z);
      dummy.rotation.set(time * petal.speed * 2 + petal.phase, time * 0.5 + petal.phase, Math.sin(time * 0.7 + petal.phase));
      dummy.scale.setScalar(petal.scale);
      dummy.updateMatrix();
      instances.setMatrixAt(index, dummy.matrix);
    });
    instances.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, petalCount]} frustumCulled={false}>
      <meshBasicMaterial color={color} transparent opacity={0.5} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

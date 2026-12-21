import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createFireParticles } from "../fireParticles";
import { sampleTrail, trailTangent, viewExtent } from "./creaturePath";

const segmentCount = 72;
const segmentSpacing = 0.15;
const fireCount = 280;
const creatureOpacity = 0.82;

const dragonTones = {
  dark: { body: "#a3261c", stripe: "#7a1a13", belly: "#e0b052", crest: "#f2c14e", horn: "#efe1c0", mane: "#ff7a2a", eye: "#ffd24a" },
  light: { body: "#2b2321", stripe: "#433430", belly: "#b23a2c", crest: "#b23a2c", horn: "#6a5644", mane: "#c2452f", eye: "#e0a52a" },
};

const cone = (radius: number, height: number, sides = 5) => new THREE.ConeGeometry(radius, height, sides).translate(0, height / 2, 0);

function createDragonAssets() {
  const toon = () => new THREE.MeshToonMaterial({ transparent: true, opacity: creatureOpacity });
  return {
    geometries: {
      sphere: new THREE.SphereGeometry(1, 14, 10),
      crest: cone(0.25, 1, 4),
      horn: cone(0.045, 0.55, 6),
      mane: cone(0.07, 0.42, 5),
      tooth: cone(0.018, 0.06, 4),
      leg: new THREE.CylinderGeometry(0.05, 0.034, 0.3, 8).translate(0, -0.15, 0),
      claw: cone(0.016, 0.09, 4),
      tail: cone(0.16, 0.55, 6),
    },
    materials: {
      body: toon(),
      instanced: toon(),
      belly: toon(),
      crest: toon(),
      horn: toon(),
      mane: toon(),
      eye: new THREE.MeshBasicMaterial({ transparent: true, opacity: creatureOpacity }),
      pupil: new THREE.MeshBasicMaterial({ color: "#120c0a" }),
      mouth: new THREE.MeshBasicMaterial({ color: "#3a0805" }),
      tooth: new THREE.MeshBasicMaterial({ color: "#f6efe0" }),
      whisker: new THREE.LineBasicMaterial(),
    },
  };
}

function createWhisker(material: THREE.Material) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(12 * 3), 3));
  return new THREE.Line(geometry, material);
}

export function FireDragon({ light, scene }: { light: boolean; scene: number }) {
  const { size, camera } = useThree();
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.InstancedMesh>(null);
  const belly = useRef<THREE.InstancedMesh>(null);
  const crests = useRef<THREE.InstancedMesh>(null);
  const head = useRef<THREE.Group>(null);
  const jaw = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Mesh>(null);
  const legs = useRef<(THREE.Group | null)[]>([]);
  const state = useRef({ intensity: 0, facing: 1, pending: 0, burst: 0, scene });
  const { geometries, materials } = useMemo(createDragonAssets, []);
  const whiskers = useMemo(() => [createWhisker(materials.whisker), createWhisker(materials.whisker)], [materials]);
  const fire = useMemo(() => createFireParticles(fireCount), []);
  const scratch = useMemo(
    () => ({
      points: Array.from({ length: segmentCount }, () => new THREE.Vector3()),
      trail: [new THREE.Vector3(), new THREE.Vector3()],
      position: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      direction: new THREE.Vector3(),
      scale: new THREE.Vector3(),
      rotation: new THREE.Quaternion(),
      matrix: new THREE.Matrix4(),
      axisX: new THREE.Vector3(1, 0, 0),
      axisY: new THREE.Vector3(0, 1, 0),
      down: new THREE.Vector3(0, -1, 0),
    }),
    [],
  );

  useEffect(() => {
    const tone = light ? dragonTones.light : dragonTones.dark;
    materials.body.color.set(tone.body);
    materials.belly.color.set(tone.belly);
    materials.crest.color.set(tone.crest);
    materials.horn.color.set(tone.horn);
    materials.mane.color.set(tone.mane);
    materials.eye.color.set(tone.eye);
    materials.whisker.color.set(tone.crest);
    fire.setLight(light);
    const mesh = body.current;
    if (!mesh) return;
    const main = new THREE.Color(tone.body);
    const stripe = new THREE.Color(tone.stripe);
    for (let index = 0; index < segmentCount; index += 1) mesh.setColorAt(index, index % 2 ? stripe : main);
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    materials.instanced.needsUpdate = true;
  }, [light, materials, fire]);

  useEffect(
    () => () => {
      Object.values(geometries).forEach((geometry) => geometry.dispose());
      Object.values(materials).forEach((material) => material.dispose());
      whiskers.forEach((line) => line.geometry.dispose());
      fire.dispose();
    },
    [geometries, materials, whiskers, fire],
  );

  useFrame(({ clock }, frameDelta) => {
    const current = state.current;
    const delta = Math.min(frameDelta, 1 / 20);
    const time = clock.elapsedTime;
    if (current.scene !== scene) {
      current.scene = scene;
      current.burst = 1.4;
    }
    current.burst = Math.max(0, current.burst - delta);
    const periodic = time % 11 < 1.3 ? 0.7 : 0;
    const target = Math.max(current.burst > 0 ? 1 : 0, periodic);
    current.intensity += (target - current.intensity) * (1 - Math.exp(-delta * (target > current.intensity ? 10 : 3)));

    const mobile = size.width < 720;
    const globalScale = mobile ? 0.62 : 1;
    const extent = viewExtent(camera, 10.6, size.width / size.height);
    const width = extent.width / globalScale;
    const height = extent.height / globalScale;
    root.current?.scale.setScalar(globalScale);
    const phase = scene * 1.7 + 0.4;
    const visible = Math.round(16 + Math.min(1, time / 6) * (segmentCount - 16));
    const headU = phase + time * 0.11;
    const path = (u: number, out: THREE.Vector3) =>
      out.set(
        width * 0.8 * Math.sin(u + phase) * Math.cos(u * 0.37 + phase),
        height * 0.7 * Math.sin(u * 1.63 + phase * 2.1),
        -1.6 + Math.sin(u * 1.21 + phase) * 0.9,
      );
    const { points, position, tangent, normal, direction, scale, rotation, matrix, axisX, axisY, down } = scratch;
    const count = sampleTrail(path, headU, visible, segmentSpacing, points, scratch.trail);

    trailTangent(points, count, 0, tangent);
    current.facing += ((tangent.x >= 0 ? 1 : -1) - current.facing) * (1 - Math.exp(-delta * 2.5));
    const facing = current.facing;
    const radiusAt = (index: number) => {
      const along = index / Math.max(1, count - 1);
      const ripple = 0.88 + 0.12 * Math.sin(along * Math.PI * 3 + time * 1.4);
      return 0.37 * Math.pow(1 - along, 0.6) * ripple * (index < 3 ? 0.78 + index * 0.07 : 1) + 0.03;
    };

    const bodyMesh = body.current;
    const bellyMesh = belly.current;
    const crestMesh = crests.current;
    if (bodyMesh && bellyMesh && crestMesh) {
      for (let index = 0; index < count; index += 1) {
        const center = points[index]!;
        trailTangent(points, count, index, tangent);
        normal.set(-tangent.y, tangent.x, 0).normalize().multiplyScalar(facing);
        const radius = radiusAt(index);
        rotation.setFromUnitVectors(axisX, tangent);
        bodyMesh.setMatrixAt(index, matrix.compose(center, rotation, scale.set(radius * 1.55, radius, radius)));
        position.copy(center).addScaledVector(normal, -radius * 0.4).setZ(center.z + radius * 0.18);
        bellyMesh.setMatrixAt(index, matrix.compose(position, rotation, scale.set(radius * 1.25, radius * 0.62, radius * 0.86)));
        direction.copy(normal).addScaledVector(tangent, -0.75).normalize();
        rotation.setFromUnitVectors(axisY, direction);
        position.copy(center).addScaledVector(normal, radius * 0.72);
        const raised = Math.abs(facing) * (index % 2 ? 0.75 : 1) * (index > count - 3 ? 0 : 1);
        crestMesh.setMatrixAt(index, matrix.compose(position, rotation, scale.setScalar(radius * 1.05 * raised + 1e-4)));
      }
      bodyMesh.count = bellyMesh.count = crestMesh.count = count;
      bodyMesh.instanceMatrix.needsUpdate = true;
      bellyMesh.instanceMatrix.needsUpdate = true;
      crestMesh.instanceMatrix.needsUpdate = true;
    }

    if (tail.current && count > 2) {
      trailTangent(points, count, count - 1, tangent);
      tail.current.position.copy(points[count - 1]!);
      direction.copy(tangent).multiplyScalar(-1);
      direction.x += Math.sin(time * 3) * 0.25;
      tail.current.quaternion.setFromUnitVectors(axisY, direction.normalize());
      tail.current.scale.setScalar(0.9 + Math.sin(time * 6) * 0.12);
    }

    legs.current.forEach((leg, legIndex) => {
      if (!leg) return;
      leg.visible = count > 12;
      if (!leg.visible) return;
      const index = Math.round([0.12, 0.42][legIndex >> 1]! * (count - 1));
      trailTangent(points, count, index, tangent);
      normal.set(-tangent.y, tangent.x, 0).normalize().multiplyScalar(facing);
      const side = legIndex % 2 ? 1 : -1;
      leg.position.copy(points[index]!).setZ(points[index]!.z + side * radiusAt(index) * 0.7);
      direction.copy(normal).multiplyScalar(-1).addScaledVector(tangent, Math.sin(time * 3.2 + legIndex * 1.7) * 0.6 - 0.2).normalize();
      leg.quaternion.setFromUnitVectors(down, direction);
      leg.scale.setScalar(radiusAt(index) * 3.4);
    });

    const headGroup = head.current;
    if (headGroup) {
      trailTangent(points, count, 0, tangent);
      headGroup.position.copy(points[0]!).addScaledVector(tangent, 0.26);
      headGroup.rotation.set(0, 0, Math.atan2(tangent.y, tangent.x));
      headGroup.scale.set(1.3, 1.3 * facing, 1.3);
      headGroup.updateMatrix();
      if (jaw.current) jaw.current.rotation.z = -current.intensity * 0.55 - Math.sin(time * 1.3) * 0.03;
      whiskers.forEach((line, side) => {
        const attribute = line.geometry.getAttribute("position") as THREE.BufferAttribute;
        const z = side ? -0.1 : 0.1;
        for (let point = 0; point < 12; point += 1) {
          const along = point / 11;
          attribute.setXYZ(point, 0.5 - along * 0.95, -0.02 + Math.sin(time * 2.2 + along * 5 + side) * 0.12 * along - along * 0.1, z * (1 + along * 2.2));
        }
        attribute.needsUpdate = true;
      });

      const mouth = position.set(0.62, -0.06, 0).applyMatrix4(headGroup.matrix);
      current.pending += current.intensity * 260 * delta;
      while (current.pending >= 1) {
        current.pending -= 1;
        const speed = 3.2 + Math.random() * 2.4;
        const spread = 0.25 * speed;
        fire.emit(mouth, tangent.x * speed + (Math.random() - 0.5) * spread, tangent.y * speed + (Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread, 0.5 + Math.random() * 0.45);
      }
      if (Math.random() < delta * 8 && count > 4) {
        fire.emit(points[Math.floor(Math.random() * count)]!, (Math.random() - 0.5) * 0.4, 0.5 + Math.random() * 0.5, 0, 0.18 + Math.random() * 0.14);
      }
    }
    fire.update(delta);
  });

  const { sphere } = geometries;
  const m = materials;
  return (
    <group ref={root}>
      <ambientLight intensity={light ? 1.6 : 1.3} />
      <directionalLight position={[-3, 5, 6]} intensity={light ? 1.4 : 2.2} />
      <instancedMesh ref={body} args={[sphere, m.instanced, segmentCount]} frustumCulled={false} />
      <instancedMesh ref={belly} args={[sphere, m.belly, segmentCount]} frustumCulled={false} />
      <instancedMesh ref={crests} args={[geometries.crest, m.crest, segmentCount]} frustumCulled={false} />
      <mesh ref={tail} geometry={geometries.tail} material={m.mane} />
      {[0, 1, 2, 3].map((legIndex) => (
        <group key={legIndex} ref={(node) => void (legs.current[legIndex] = node)}>
          <mesh geometry={geometries.leg} material={m.body} />
          <mesh geometry={sphere} material={m.belly} position={[0, -0.31, 0]} scale={0.055} />
          {[-1, 0, 1].map((claw) => (
            <mesh key={claw} geometry={geometries.claw} material={m.horn} position={[claw * 0.035, -0.33, 0.02]} rotation={[Math.PI * 0.75, 0, claw * 0.4]} />
          ))}
        </group>
      ))}
      <group ref={head}>
        <mesh geometry={sphere} material={m.body} position={[0, 0.04, 0]} scale={[0.34, 0.22, 0.21]} />
        <mesh geometry={sphere} material={m.body} position={[0.32, 0.03, 0]} scale={[0.31, 0.125, 0.145]} />
        <mesh geometry={sphere} material={m.crest} position={[0.6, 0.06, 0]} scale={0.07} />
        <mesh geometry={sphere} material={m.mouth} position={[0.3, -0.05, 0]} scale={[0.25, 0.05, 0.1]} />
        <group ref={jaw} position={[0.08, -0.06, 0]}>
          <mesh geometry={sphere} material={m.belly} position={[0.24, -0.03, 0]} scale={[0.29, 0.07, 0.105]} />
          {[0.18, 0.28, 0.38, 0.46].flatMap((x) =>
            [1, -1].map((side) => <mesh key={`${x}${side}`} geometry={geometries.tooth} material={m.tooth} position={[x, 0.02, side * 0.06]} />),
          )}
          {[1, -1].map((side) => (
            <mesh key={side} geometry={geometries.mane} material={m.mane} position={[0.05, -0.05, side * 0.06]} rotation={[0, 0, Math.PI * 0.72]} scale={0.7} />
          ))}
        </group>
        {[1, -1].map((side) => (
          <group key={side}>
            <mesh geometry={sphere} material={m.eye} position={[0.14, 0.13, side * 0.15]} scale={0.055} />
            <mesh geometry={sphere} material={m.pupil} position={[0.17, 0.13, side * 0.19]} scale={[0.014, 0.04, 0.014]} />
            <mesh geometry={geometries.mane} material={m.body} position={[0.2, 0.18, side * 0.15]} rotation={[0, 0, 1.75]} scale={0.6} />
            <mesh geometry={geometries.horn} material={m.horn} position={[-0.02, 0.18, side * 0.1]} rotation={[side * -0.25, 0, 1.05]} />
            <mesh geometry={geometries.horn} material={m.horn} position={[-0.25, 0.42, side * 0.14]} rotation={[side * -0.2, 0, 0.35]} scale={0.45} />
          </group>
        ))}
        {[0, 1, 2, 3, 4].map((tuft) => (
          <mesh
            key={tuft}
            geometry={geometries.mane}
            material={m.mane}
            position={[-0.18, 0.04 + (tuft - 2) * 0.05, (tuft - 2) * 0.07]}
            rotation={[(tuft - 2) * 0.35, 0, 1.5 + (tuft - 2) * 0.22]}
            scale={1 + (tuft % 2) * 0.35}
          />
        ))}
        {whiskers.map((line, side) => (
          <primitive key={side} object={line} />
        ))}
      </group>
      <primitive object={fire.points} />
    </group>
  );
}

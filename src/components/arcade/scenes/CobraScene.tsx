import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { tatamiTexture } from "../arcadeTextures";
import {
  cellCenter,
  snakeCell,
  snakeColumns,
  snakeRows,
  toWorldX,
  toWorldZ,
  worldScale,
  type ArcadeSession,
  type Direction,
  type FoodKind,
} from "../arcadeModel";

const maxInstances = snakeColumns * snakeRows * 2;
const fieldWidth = snakeColumns * snakeCell * worldScale;
const fieldDepth = snakeRows * snakeCell * worldScale;
const headingOf: Record<Direction, number> = { right: 0, up: Math.PI / 2, left: Math.PI, down: -Math.PI / 2 };
const foodOrder: FoodKind[] = ["dobok", "glove", "helmet", "target"];

function easeStep(value: number) {
  return value * value * (3 - 2 * value);
}

function FoodModels({ groups }: { groups: RefObject<(THREE.Group | null)[]> }) {
  const assign = (index: number) => (node: THREE.Group | null) => {
    if (groups.current) groups.current[index] = node;
  };
  return (
    <>
      <group ref={assign(0)}>
        <mesh>
          <boxGeometry args={[0.46, 0.14, 0.38]} />
          <meshStandardMaterial color="#f4efe3" roughness={0.8} />
        </mesh>
        <mesh position-y={0.075}>
          <boxGeometry args={[0.48, 0.02, 0.08]} />
          <meshStandardMaterial color="#141210" />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[0.08, 0.075, side * 0.07]} rotation-y={side * 0.7}>
            <boxGeometry args={[0.24, 0.02, 0.04]} />
            <meshStandardMaterial color="#141210" />
          </mesh>
        ))}
      </group>
      <group ref={assign(1)}>
        <mesh scale={[1.1, 0.95, 0.9]}>
          <sphereGeometry args={[0.2, 20, 14]} />
          <meshStandardMaterial color="#c8322b" roughness={0.45} />
        </mesh>
        <mesh position={[0.08, 0.04, 0.16]} scale={[0.6, 0.6, 0.8]}>
          <sphereGeometry args={[0.1, 14, 10]} />
          <meshStandardMaterial color="#c8322b" roughness={0.45} />
        </mesh>
        <mesh position-x={-0.22} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.13, 0.13, 0.12, 18]} />
          <meshStandardMaterial color="#f4efe3" />
        </mesh>
      </group>
      <group ref={assign(2)}>
        <mesh>
          <sphereGeometry args={[0.24, 22, 14, 0, Math.PI * 2, 0, Math.PI / 1.9]} />
          <meshStandardMaterial color="#1f5fb0" roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.2, 0.02, 0]} rotation-z={-0.3}>
          <boxGeometry args={[0.06, 0.12, 0.26]} />
          <meshStandardMaterial color="#f4efe3" />
        </mesh>
      </group>
      <group ref={assign(3)}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.24, 0.24, 0.08, 28]} />
          <meshStandardMaterial color="#b9302a" roughness={0.5} />
        </mesh>
        <mesh rotation-z={Math.PI / 2} position-x={0.045}>
          <torusGeometry args={[0.13, 0.025, 8, 28]} />
          <meshStandardMaterial color="#f4efe3" />
        </mesh>
        <mesh position-y={-0.32}>
          <boxGeometry args={[0.07, 0.24, 0.07]} />
          <meshStandardMaterial color="#2b2219" />
        </mesh>
      </group>
    </>
  );
}

export function CobraScene({ sessionRef }: { sessionRef: RefObject<ArcadeSession> }) {
  const body = useRef<THREE.InstancedMesh>(null);
  const head = useRef<THREE.Group>(null);
  const tongue = useRef<THREE.Group>(null);
  const food = useRef<THREE.Group>(null);
  const foodRing = useRef<THREE.Mesh>(null);
  const foodModels = useRef<(THREE.Group | null)[]>([]);
  const heading = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const mat = useMemo(() => {
    const texture = tatamiTexture(snakeColumns, snakeRows, "#5c5233", "#4f4629");
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }, []);
  useEffect(() => () => mat.dispose(), [mat]);

  useEffect(() => {
    const mesh = body.current;
    if (!mesh) return;
    const color = new THREE.Color();
    for (let index = 0; index < maxInstances; index += 1) {
      const band = Math.floor(index / 2) % 4;
      color.set(band === 3 ? "#e0b13a" : band % 2 ? "#a72a24" : "#7e1f1a");
      mesh.setColorAt(index, color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    const state = sessionRef.current;
    const mesh = body.current;
    if (!state || !mesh) return;
    const time = clock.elapsedTime;
    const progress = easeStep(state.stepProgress);
    const points = state.snake.map((part, index) => {
      const to = cellCenter(part);
      const from = cellCenter(state.previousSnake[index] ?? part);
      return {
        x: toWorldX(from.x + (to.x - from.x) * progress),
        z: toWorldZ(from.y + (to.y - from.y) * progress),
      };
    });
    const total = points.length;
    let count = 0;
    points.forEach((point, index) => {
      const radius = 0.25 - (0.12 * index) / Math.max(1, total);
      const sway = Math.sin(time * 6 - index * 0.7) * 0.015;
      const place = (x: number, z: number, scale: number) => {
        dummy.position.set(x, scale * 0.82, z + sway);
        dummy.scale.set(scale, scale * 0.82, scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(count, dummy.matrix);
        count += 1;
      };
      place(point.x, point.z, radius);
      const next = points[index + 1];
      if (next) place((point.x + next.x) / 2, (point.z + next.z) / 2, radius - 0.01);
    });
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;

    const first = points[0];
    if (head.current && first) {
      const target = headingOf[state.direction];
      let turn = target - heading.current;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      heading.current += turn * 0.35;
      head.current.position.set(first.x, 0.3, first.z);
      head.current.rotation.y = heading.current;
    }
    if (tongue.current) tongue.current.scale.x = 0.6 + Math.max(0, Math.sin(time * 9)) * 0.8;

    const center = cellCenter(state.food);
    if (food.current) {
      food.current.position.set(toWorldX(center.x), 0.32 + Math.sin(time * 3) * 0.06, toWorldZ(center.y));
      food.current.rotation.y = time * 1.4;
    }
    foodModels.current.forEach((model, index) => {
      if (model) model.visible = foodOrder[index] === state.foodKind;
    });
    if (foodRing.current) {
      foodRing.current.position.set(toWorldX(center.x), 0.02, toWorldZ(center.y));
      foodRing.current.scale.setScalar(1 + Math.sin(time * 4) * 0.12);
    }
  });

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[fieldWidth, fieldDepth]} />
        <meshStandardMaterial map={mat} roughness={0.95} />
      </mesh>
      {[
        [0, -fieldDepth / 2 - 0.12, fieldWidth + 0.48, 0.24],
        [0, fieldDepth / 2 + 0.12, fieldWidth + 0.48, 0.24],
      ].map(([x, z, width, depth]) => (
        <mesh key={z} position={[x!, 0.1, z!]}>
          <boxGeometry args={[width!, 0.2, depth!]} />
          <meshStandardMaterial color="#b9302a" roughness={0.6} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (fieldWidth / 2 + 0.12), 0.1, 0]}>
          <boxGeometry args={[0.24, 0.2, fieldDepth]} />
          <meshStandardMaterial color="#1f5fb0" roughness={0.6} />
        </mesh>
      ))}
      <instancedMesh ref={body} args={[undefined, undefined, maxInstances]} frustumCulled={false}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial roughness={0.35} metalness={0.1} />
      </instancedMesh>
      <group ref={head}>
        <mesh scale={[0.36, 0.2, 0.3]}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color="#a72a24" roughness={0.35} />
        </mesh>
        <mesh position={[-0.16, 0.12, 0]} scale={[0.1, 0.32, 0.46]}>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial color="#7e1f1a" roughness={0.5} />
        </mesh>
        <mesh position={[-0.1, 0.13, 0]} scale={[0.04, 0.2, 0.3]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#e0b13a" roughness={0.5} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[0.2, 0.1, side * 0.12]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshStandardMaterial color="#ffd166" emissive="#ffb000" emissiveIntensity={0.8} />
          </mesh>
        ))}
        <group ref={tongue} position={[0.34, -0.02, 0]}>
          <mesh position-x={0.07}>
            <boxGeometry args={[0.14, 0.015, 0.025]} />
            <meshBasicMaterial color="#ff5470" />
          </mesh>
        </group>
      </group>
      <group ref={food}>
        <FoodModels groups={foodModels} />
      </group>
      <mesh ref={foodRing} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.3, 0.36, 32]} />
        <meshBasicMaterial color="#ffcf8a" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

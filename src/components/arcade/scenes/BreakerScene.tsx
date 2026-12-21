import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { tatamiTexture } from "../arcadeTextures";
import {
  boardHeight,
  boardWidth,
  brickHeight,
  brickWidth,
  toWorldX,
  toWorldZ,
  worldScale,
  type ArcadeSession,
} from "../arcadeModel";

const maxBricks = 70;
const maxShards = 48;
const shardLife = 1.1;
const boardW = brickWidth * worldScale;
const boardD = brickHeight * worldScale;
const width = boardWidth * worldScale;
const depth = boardHeight * worldScale;

function Mugunghwa() {
  return (
    <group>
      {Array.from({ length: 5 }, (_, index) => {
        const angle = (index / 5) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.17, 0, Math.sin(angle) * 0.17]}
            rotation={[0, -angle, 0.25]}
            scale={[0.2, 0.05, 0.14]}
          >
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color="#f08fb4" roughness={0.5} />
          </mesh>
        );
      })}
      <mesh position-y={0.03}>
        <sphereGeometry args={[0.09, 14, 10]} />
        <meshStandardMaterial color="#b0123f" emissive="#7a0b2b" emissiveIntensity={0.5} />
      </mesh>
      <mesh position-y={0.12}>
        <cylinderGeometry args={[0.012, 0.012, 0.18, 6]} />
        <meshStandardMaterial color="#ffe08a" emissive="#ffc94a" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

export function BreakerScene({ sessionRef }: { sessionRef: RefObject<ArcadeSession> }) {
  const bricks = useRef<THREE.InstancedMesh>(null);
  const shards = useRef<THREE.InstancedMesh>(null);
  const flower = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const paddle = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const mat = useMemo(() => tatamiTexture(18, 11, "#4b4f3a", "#414533"), []);
  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(({ clock }) => {
    const state = sessionRef.current;
    const brickMesh = bricks.current;
    const shardMesh = shards.current;
    if (!state || !brickMesh || !shardMesh) return;
    const time = clock.elapsedTime;

    state.bricks.slice(0, maxBricks).forEach((brick, index) => {
      dummy.position.set(toWorldX(brick.x + brickWidth / 2), 0.13, toWorldZ(brick.y + brickHeight / 2));
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(brick.alive ? 1 : 0);
      dummy.updateMatrix();
      brickMesh.setMatrixAt(index, dummy.matrix);
      color.setHSL((brick.hue + 22) / 360, 0.42, 0.52);
      brickMesh.setColorAt(index, color);
    });
    brickMesh.count = Math.min(maxBricks, state.bricks.length);
    brickMesh.instanceMatrix.needsUpdate = true;
    if (brickMesh.instanceColor) brickMesh.instanceColor.needsUpdate = true;

    let shardCount = 0;
    for (const burst of state.bursts) {
      const age = state.clock - burst.born;
      if (burst.kind !== "brick" || age > shardLife || shardCount >= maxShards - 1) continue;
      const fall = Math.max(0.11, 0.3 + age * 2.6 - age * age * 7);
      const fade = 1 - age / shardLife;
      [-1, 1].forEach((side) => {
        dummy.position.set(toWorldX(burst.x) + side * (boardW / 4 + age * 1.3), fall, toWorldZ(burst.y) + age * 0.6);
        dummy.rotation.set(age * 2, 0, -side * age * 5);
        dummy.scale.set(fade, 1, 1);
        dummy.updateMatrix();
        shardMesh.setMatrixAt(shardCount, dummy.matrix);
        color.setHSL((burst.hue + 22) / 360, 0.42, 0.5);
        shardMesh.setColorAt(shardCount, color);
        shardCount += 1;
      });
    }
    shardMesh.count = shardCount;
    shardMesh.instanceMatrix.needsUpdate = true;
    if (shardMesh.instanceColor) shardMesh.instanceColor.needsUpdate = true;

    const ballX = toWorldX(state.ball.x);
    const ballZ = toWorldZ(state.ball.y);
    flower.current?.position.set(ballX, 0.34 + Math.sin(time * 5) * 0.04, ballZ);
    if (flower.current) flower.current.rotation.y = time * 3;
    shadow.current?.position.set(ballX, 0.01, ballZ);
    paddle.current?.position.set(toWorldX(state.paddleX), 0.2, toWorldZ(boardHeight - 30.5));
  });

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={mat} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.14, -depth / 2 - 0.15]}>
        <boxGeometry args={[width + 0.6, 0.28, 0.3]} />
        <meshStandardMaterial color="#6b4a2f" roughness={0.7} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (width / 2 + 0.15), 0.14, 0]}>
          <boxGeometry args={[0.3, 0.28, depth]} />
          <meshStandardMaterial color="#6b4a2f" roughness={0.7} />
        </mesh>
      ))}
      <instancedMesh ref={bricks} args={[undefined, undefined, maxBricks]} frustumCulled={false}>
        <boxGeometry args={[boardW, 0.22, boardD]} />
        <meshStandardMaterial roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={shards} args={[undefined, undefined, maxShards]} frustumCulled={false}>
        <boxGeometry args={[boardW / 2, 0.22, boardD]} />
        <meshStandardMaterial roughness={0.65} />
      </instancedMesh>
      <group ref={paddle}>
        <mesh rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.17, 2.05, 6, 16]} />
          <meshStandardMaterial color="#b9302a" roughness={0.45} />
        </mesh>
        <mesh position-y={0.17}>
          <boxGeometry args={[1.2, 0.02, 0.12]} />
          <meshStandardMaterial color="#f4efe3" />
        </mesh>
      </group>
      <group ref={flower}>
        <Mugunghwa />
      </group>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.28, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.35} depthWrite={false} />
      </mesh>
    </group>
  );
}

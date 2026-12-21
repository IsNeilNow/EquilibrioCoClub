import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { taegeukHalf } from "@/lib/three/taegeukGeometry";
import { boardHeight, boardWidth, toWorldX, toWorldZ, worldScale, type ArcadeSession } from "../arcadeModel";

const width = boardWidth * worldScale;
const depth = boardHeight * worldScale;
const paddleLength = 84 * worldScale;

function Shield({ color, groupRef }: { color: string; groupRef: RefObject<THREE.Group | null> }) {
  return (
    <group ref={groupRef}>
      <mesh rotation-x={Math.PI / 2}>
        <capsuleGeometry args={[0.16, paddleLength - 0.32, 6, 16]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh position-y={0.17}>
        <boxGeometry args={[0.1, 0.02, paddleLength * 0.55]} />
        <meshStandardMaterial color="#f4efe3" />
      </mesh>
    </group>
  );
}

export function BalanceScene({ sessionRef }: { sessionRef: RefObject<ArcadeSession> }) {
  const player = useRef<THREE.Group>(null);
  const rival = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const geometries = useMemo(() => ({ red: taegeukHalf(true, 0.1), blue: taegeukHalf(false, 0.1) }), []);
  useEffect(() => () => Object.values(geometries).forEach((geometry) => geometry.dispose()), [geometries]);

  useFrame(({ clock }) => {
    const state = sessionRef.current;
    if (!state) return;
    const time = clock.elapsedTime;
    player.current?.position.set(toWorldX(32.5), 0.2, toWorldZ(state.paddleX));
    rival.current?.position.set(toWorldX(boardWidth - 32.5), 0.2, toWorldZ(state.rivalPaddleY));
    const x = toWorldX(state.ball.x);
    const z = toWorldZ(state.ball.y);
    if (ball.current) {
      ball.current.position.set(x, 0.36 + Math.sin(time * 4) * 0.04, z);
      ball.current.rotation.y = -Math.atan2(state.ball.vy, state.ball.vx) * 0.2 + time * 4;
    }
    shadow.current?.position.set(x, 0.01, z);
  });

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#3b4048" roughness={0.9} />
      </mesh>
      <mesh position-y={0.01} rotation-y={Math.PI / 8}>
        <cylinderGeometry args={[depth * 0.46, depth * 0.46, 0.02, 8]} />
        <meshStandardMaterial color="#2a5f9e" roughness={0.85} />
      </mesh>
      <mesh position-y={0.025} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.15, 1.22, 48]} />
        <meshBasicMaterial color="#f4efe3" transparent opacity={0.5} />
      </mesh>
      {Array.from({ length: 11 }, (_, index) => (
        <mesh key={index} position={[0, 0.03, -depth / 2 + 0.55 + index * ((depth - 1.1) / 10)]}>
          <boxGeometry args={[0.06, 0.02, 0.4]} />
          <meshBasicMaterial color="#f4efe3" transparent opacity={0.45} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, 0.12, side * (depth / 2 + 0.12)]}>
          <boxGeometry args={[width + 0.4, 0.24, 0.24]} />
          <meshStandardMaterial color="#6b4a2f" roughness={0.7} />
        </mesh>
      ))}
      <Shield color="#c0392b" groupRef={player} />
      <Shield color="#1f5fb0" groupRef={rival} />
      <group ref={ball}>
        <group rotation-x={-Math.PI / 2} scale={0.32}>
          <mesh geometry={geometries.red}>
            <meshStandardMaterial color="#cd2e3a" roughness={0.4} />
          </mesh>
          <mesh geometry={geometries.blue}>
            <meshStandardMaterial color="#0047a0" roughness={0.4} />
          </mesh>
        </group>
      </group>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.32, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.35} depthWrite={false} />
      </mesh>
    </group>
  );
}

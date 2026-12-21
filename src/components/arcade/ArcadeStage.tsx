import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { boardHeight, boardWidth, clampPaddle, toWorldX, toWorldZ, updateSession, worldScale, type ArcadeSession } from "./arcadeModel";
import { BalanceScene } from "./scenes/BalanceScene";
import { BreakerScene } from "./scenes/BreakerScene";
import { CobraScene } from "./scenes/CobraScene";
import { DojangRoom } from "./scenes/DojangRoom";

export type ArcadeStageProps = {
  sessionRef: RefObject<ArcadeSession>;
  runningRef: RefObject<boolean>;
  onFrame: (finished: boolean) => void;
};

const ringCount = 8;
const ringLife = 0.7;
const burstColor: Record<string, string> = { food: "#ffcf8a", brick: "#f6d7a7", point: "#f4efe3", miss: "#ff5a4f" };

function GameLoop({ sessionRef, runningRef, onFrame }: ArcadeStageProps) {
  useFrame((_, frameDelta) => {
    const state = sessionRef.current;
    if (!state) return;
    const delta = Math.min(frameDelta, 0.04);
    state.clock += delta;
    if (!runningRef.current || state.paused || state.ended) return;
    onFrame(updateSession(state, delta));
  });
  return null;
}

function BurstRings({ sessionRef }: { sessionRef: RefObject<ArcadeSession> }) {
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(() => {
    const state = sessionRef.current;
    if (!state) return;
    const recent = state.bursts.filter((burst) => state.clock - burst.born < ringLife).slice(-ringCount);
    rings.current.forEach((ring, index) => {
      if (!ring) return;
      const burst = recent[index];
      ring.visible = Boolean(burst);
      if (!burst) return;
      const age = (state.clock - burst.born) / ringLife;
      const material = ring.material as THREE.MeshBasicMaterial;
      ring.position.set(toWorldX(burst.x), 0.05, toWorldZ(burst.y));
      ring.scale.setScalar(0.3 + age * (burst.kind === "point" ? 3 : 1.6));
      material.opacity = 1 - age;
      material.color.set(burstColor[burst.kind]!);
    });
  });
  return (
    <>
      {Array.from({ length: ringCount }, (_, index) => (
        <mesh key={index} ref={(node) => void (rings.current[index] = node)} rotation-x={-Math.PI / 2} visible={false}>
          <ringGeometry args={[0.8, 1, 40]} />
          <meshBasicMaterial transparent depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

function PointerPlane({ sessionRef }: { sessionRef: RefObject<ArcadeSession> }) {
  const material = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), []);
  const move = (event: ThreeEvent<PointerEvent>) => {
    const state = sessionRef.current;
    if (!state || state.game === "cobra") return;
    state.paddleX =
      state.game === "flower" ? event.point.x / worldScale + boardWidth / 2 : event.point.z / worldScale + boardHeight / 2;
    clampPaddle(state);
  };
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.3} material={material} onPointerMove={move} onPointerDown={move}>
      <planeGeometry args={[40, 30]} />
    </mesh>
  );
}

export default function ArcadeStage(props: ArcadeStageProps) {
  const game = props.sessionRef.current?.game ?? "cobra";
  return (
    <Canvas
      className="arcade-board"
      dpr={[1, 1.75]}
      camera={{ position: [0, 14.2, 10.4], fov: 36 }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0.7)}
      resize={{ offsetSize: true }}
    >
      <color attach="background" args={["#15110d"]} />
      <fog attach="fog" args={["#15110d", 20, 34]} />
      <hemisphereLight args={["#fff1dc", "#2a1d14", 1.2]} />
      <directionalLight position={[-5, 11, 7]} intensity={1.7} />
      <pointLight position={[0, 5, 1]} intensity={22} distance={18} color="#ffb070" />
      <GameLoop {...props} />
      <DojangRoom game={game} />
      {game === "cobra" && <CobraScene sessionRef={props.sessionRef} />}
      {game === "flower" && <BreakerScene sessionRef={props.sessionRef} />}
      {game === "balance" && <BalanceScene sessionRef={props.sessionRef} />}
      <BurstRings sessionRef={props.sessionRef} />
      <PointerPlane sessionRef={props.sessionRef} />
    </Canvas>
  );
}

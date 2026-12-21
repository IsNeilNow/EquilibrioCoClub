import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { cycle, smoothStep } from "@/components/ambient/scrollTracker";
import type { SceneTone } from "../sceneTone";

const strokePoints = 60;

/** El ensō trazado de un solo gesto: la mente completa, sin inclinarse a un lado. */
export function EnsoScene({ tone, light }: { tone: SceneTone; light: boolean }) {
  const stroke = useRef<THREE.Mesh>(null);
  const brush = useRef<THREE.Mesh>(null);
  const { tube, points } = useMemo(() => {
    const path = Array.from({ length: strokePoints }, (_, index) => {
      const angle = Math.PI / 2 + 0.3 - (index / (strokePoints - 1)) * Math.PI * 1.88;
      const radius = 0.95 + Math.sin(index * 0.4) * 0.03;
      return new THREE.Vector3(Math.cos(angle) * radius, 0.95 + Math.sin(angle) * radius, 0);
    });
    return { tube: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 120, 0.07, 8), points: path };
  }, []);
  useEffect(() => () => tube.dispose(), [tube]);
  useFrame(({ clock }) => {
    const progress = smoothStep(0.05, 0.6, cycle(clock.elapsedTime, 4));
    tube.setDrawRange(0, Math.floor((tube.index!.count * progress) / 6) * 6);
    const point = points[Math.min(strokePoints - 1, Math.floor(progress * (strokePoints - 1)))]!;
    brush.current?.position.set(point.x, point.y, 0.12);
    if (stroke.current) stroke.current.rotation.z = Math.sin(clock.elapsedTime * 0.3) * 0.05;
  });
  return (
    <>
      <mesh ref={stroke} geometry={tube}><meshBasicMaterial color={light ? "#1b1714" : "#e9dfcc"} /></mesh>
      <mesh ref={brush}><coneGeometry args={[0.07, 0.3, 8]} /><meshToonMaterial color={tone.accent} /></mesh>
    </>
  );
}

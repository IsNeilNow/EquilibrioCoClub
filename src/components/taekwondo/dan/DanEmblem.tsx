import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { cycle, smoothStep } from "@/components/ambient/scrollTracker";

const gold = "#d8a441";
const emblemPosition: [number, number, number] = [-1.15, 1.35, -1.3];

type EmblemProps = { material: THREE.Material; accent: THREE.Material };

/** 1.er Dan · Koryo: el carácter 士 (seonbi, el sabio guerrero) se escribe trazo a trazo. */
function KoryoScholar({ material, accent }: EmblemProps) {
  const strokes = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const progress = cycle(clock.elapsedTime, 4);
    strokes.current?.children.forEach((stroke, index) => {
      const drawn = smoothStep(index * 0.2, index * 0.2 + 0.18, progress) * (1 - smoothStep(0.88, 1, progress));
      stroke.scale.set(index === 1 ? 1 : Math.max(drawn, 0.001), index === 1 ? Math.max(drawn, 0.001) : 1, 1);
    });
  });
  return (
    <group>
      <mesh material={accent} position-z={-0.1}><circleGeometry args={[0.85, 48]} /></mesh>
      <group ref={strokes}>
        <mesh material={material} position={[0, 0.25, 0]}><boxGeometry args={[1.1, 0.1, 0.08]} /></mesh>
        <mesh material={material} position={[0, -0.05, 0]}><boxGeometry args={[0.1, 0.9, 0.08]} /></mesh>
        <mesh material={material} position={[0, -0.45, 0]}><boxGeometry args={[0.7, 0.1, 0.08]} /></mesh>
      </group>
    </group>
  );
}

/** 2.º Dan · Keumgang: el diamante indestructible gira y destella. */
function KeumgangDiamond({ material, accent }: EmblemProps) {
  const diamond = useRef<THREE.Mesh>(null);
  const sparks = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    diamond.current?.rotation.set(0.3, time * 0.9, 0);
    sparks.current?.children.forEach((spark, index) => {
      const burst = cycle(time + index * 0.15, 1.8);
      const angle = (index / 8) * Math.PI * 2;
      spark.position.set(Math.cos(angle) * (0.5 + burst * 0.7), Math.sin(angle) * (0.5 + burst * 0.7), 0);
      spark.scale.setScalar((1 - burst) * 0.08 + 0.001);
    });
  });
  return (
    <group>
      <mesh ref={diamond} material={material} scale={[0.55, 0.8, 0.55]}><octahedronGeometry args={[1, 0]} /></mesh>
      <group ref={sparks}>
        {Array.from({ length: 8 }, (_, index) => (
          <mesh key={index} material={accent}><octahedronGeometry args={[1, 0]} /></mesh>
        ))}
      </group>
    </group>
  );
}

/** 3.er Dan · Taebaek: la montaña sagrada se eleva y el sol sale sobre su cima. */
function TaebaekMountain({ material, accent }: EmblemProps) {
  const mountain = useRef<THREE.Group>(null);
  const sun = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const progress = cycle(clock.elapsedTime, 5);
    const rise = smoothStep(0, 0.4, progress) * (1 - smoothStep(0.9, 1, progress));
    mountain.current?.scale.set(1, Math.max(rise, 0.001), 1);
    sun.current?.position.set(0, -0.2 + smoothStep(0.3, 0.75, progress) * 1.2, -0.3);
  });
  return (
    <group position-y={-0.6}>
      <mesh ref={sun} material={accent}><circleGeometry args={[0.28, 32]} /></mesh>
      <group ref={mountain}>
        <mesh material={material} position-y={0.55}><coneGeometry args={[0.8, 1.1, 6]} /></mesh>
        <mesh position-y={0.95}><coneGeometry args={[0.3, 0.32, 6]} /><meshToonMaterial color="#f4efe3" /></mesh>
      </group>
    </group>
  );
}

/** 4.º Dan · Pyongwon: la llanura inmensa, una ola de viento recorre la hierba. */
function PyongwonPlain({ material }: EmblemProps) {
  const grass = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const mesh = grass.current;
    if (!mesh) return;
    const time = clock.elapsedTime;
    for (let index = 0; index < 60; index += 1) {
      const x = (index % 15) / 7 - 1;
      const z = Math.floor(index / 15) * 0.2 - 0.3;
      dummy.position.set(x * 1.3, -0.7, z);
      dummy.rotation.set(0, 0, Math.sin(time * 2.4 - x * 3) * 0.45);
      dummy.scale.setScalar(0.8 + (index % 3) * 0.15);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh material={material} position={[0, -0.7, 0]}><boxGeometry args={[2.8, 0.04, 0.8]} /></mesh>
      <instancedMesh ref={grass} args={[undefined, material, 60]}>
        <coneGeometry args={[0.03, 0.35, 3]} />
      </instancedMesh>
    </group>
  );
}

/** 5.º Dan · Sipjin: los diez símbolos de longevidad orbitan y se ordenan en 十. */
function SipjinDecimal({ accent }: EmblemProps) {
  const orbs = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const align = smoothStep(0.35, 0.55, cycle(time, 6)) * (1 - smoothStep(0.85, 1, cycle(time, 6)));
    orbs.current?.children.forEach((orb, index) => {
      const angle = (index / 10) * Math.PI * 2 + time * 0.6;
      const crossX = index < 5 ? (index - 2) * 0.3 : 0;
      const crossY = index < 5 ? 0 : [-0.9, -0.6, -0.3, 0.3, 0.6][index - 5]!;
      orb.position.set(THREE.MathUtils.lerp(Math.cos(angle) * 0.9, crossX, align), THREE.MathUtils.lerp(Math.sin(angle) * 0.9, crossY, align), 0);
    });
  });
  return (
    <group ref={orbs}>
      {Array.from({ length: 10 }, (_, index) => (
        <mesh key={index} material={accent} scale={0.11}><sphereGeometry args={[1, 14, 10]} /></mesh>
      ))}
    </group>
  );
}

/** 6.º Dan · Jitae: la tierra empuja; las rocas se elevan y vuelven a asentarse. */
function JitaeEarth({ material }: EmblemProps) {
  const rocks = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    rocks.current?.children.forEach((rock, index) => {
      const lift = Math.max(0, Math.sin(time * 1.6 - index * 0.7));
      rock.position.set((index - 2) * 0.45, -0.6 + lift * 0.9, (index % 2) * 0.2);
      rock.rotation.set(lift * 1.4, index + lift, 0);
    });
  });
  return (
    <group>
      <mesh material={material} position-y={-0.75}><cylinderGeometry args={[1.3, 1.4, 0.12, 8]} /></mesh>
      <group ref={rocks}>
        {Array.from({ length: 5 }, (_, index) => (
          <mesh key={index} material={material} scale={0.16 + (index % 2) * 0.06}><dodecahedronGeometry args={[1, 0]} /></mesh>
        ))}
      </group>
    </group>
  );
}

/** 7.º Dan · Cheonkwon: el cielo desciende en haces de luz sobre las manos abiertas. */
function CheonkwonHeaven({ accent }: EmblemProps) {
  const rays = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (!rays.current) return;
    rays.current.rotation.y = time * 0.4;
    rays.current.children.forEach((ray, index) => {
      ((ray as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.15 + Math.max(0, Math.sin(time * 2 + index)) * 0.35;
    });
  });
  return (
    <group position-y={0.3}>
      <mesh material={accent} position-y={0.7} rotation-x={Math.PI / 2}><torusGeometry args={[0.7, 0.03, 8, 48]} /></mesh>
      <group ref={rays}>
        {Array.from({ length: 6 }, (_, index) => {
          const angle = (index / 6) * Math.PI * 2;
          return (
            <mesh key={index} position={[Math.cos(angle) * 0.55, -0.2, Math.sin(angle) * 0.55]}>
              <cylinderGeometry args={[0.02, 0.12, 1.8, 8, 1, true]} />
              <meshBasicMaterial color="#fff1c4" transparent depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/** 8.º Dan · Hansu: una gota cae y el agua responde en ondas que se expanden. */
function HansuWater({ accent }: EmblemProps) {
  const drop = useRef<THREE.Mesh>(null);
  const ripples = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const fall = cycle(time, 2.4);
    drop.current?.position.set(0, 0.9 - Math.min(fall * 3, 1) * 1.6, 0);
    if (drop.current) drop.current.visible = fall < 0.33;
    ripples.current?.children.forEach((ripple, index) => {
      const spread = cycle(time - 0.8 - index * 0.35, 2.4);
      ripple.scale.setScalar(0.1 + spread * 1.4);
      ((ripple as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - spread) * 0.7;
    });
  });
  return (
    <group>
      <mesh ref={drop} material={accent} scale={[0.07, 0.1, 0.07]}><sphereGeometry args={[1, 12, 10]} /></mesh>
      <group ref={ripples} position-y={-0.7}>
        {[0, 1, 2].map((index) => (
          <mesh key={index} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.9, 0.96, 48]} />
            <meshBasicMaterial color="#8fc6d8" transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** 9.º Dan · Ilyeo: mente y cuerpo se vuelven uno; las dos mitades giran hasta fundirse. */
function IlyeoOneness({ material, accent }: EmblemProps) {
  const halves = useRef<THREE.Group>(null);
  const swirl = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const merge = smoothStep(0.2, 0.6, cycle(time, 5));
    halves.current?.children.forEach((half, index) => {
      half.position.x = (index ? 1 : -1) * (1 - merge) * 0.6;
      half.rotation.z = time * 0.8;
    });
    if (swirl.current) swirl.current.rotation.z = -time * 1.2;
  });
  return (
    <group>
      <group ref={halves}>
        <mesh material={accent}><circleGeometry args={[0.45, 32, 0, Math.PI]} /></mesh>
        <mesh material={material}><circleGeometry args={[0.45, 32, Math.PI, Math.PI]} /></mesh>
      </group>
      <group ref={swirl}>
        {[0, 1, 2, 3].map((arm) => (
          <group key={arm} rotation-z={(arm * Math.PI) / 2}>
            <mesh material={material} position={[0, 0.72, 0]}><boxGeometry args={[0.06, 0.4, 0.05]} /></mesh>
            <mesh material={material} position={[0.15, 0.9, 0]}><boxGeometry args={[0.3, 0.06, 0.05]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

const emblems = [KoryoScholar, KeumgangDiamond, TaebaekMountain, PyongwonPlain, SipjinDecimal, JitaeEarth, CheonkwonHeaven, HansuWater, IlyeoOneness];

/** Elemento simbólico extra de cada dan, inspirado en el significado de su poomsae. */
export function DanEmblem({ dan }: { dan: number }) {
  const Emblem = emblems[dan - 1] ?? KoryoScholar;
  const materials = useMemo(
    () => ({
      material: new THREE.MeshToonMaterial({ color: gold }),
      accent: new THREE.MeshBasicMaterial({ color: "#c2452f", transparent: true, opacity: 0.85 }),
    }),
    [],
  );
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);
  const root = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (root.current) root.current.position.y = emblemPosition[1] + Math.sin(clock.elapsedTime * 0.9) * 0.05;
  });
  return (
    <group ref={root} position={emblemPosition} scale={0.85}>
      <Emblem material={materials.material} accent={materials.accent} />
    </group>
  );
}

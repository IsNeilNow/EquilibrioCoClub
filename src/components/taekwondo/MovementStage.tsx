import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { LazyCanvas } from "./LazyCanvas";
import { createFighter } from "@/lib/figure/fighter";
import { blend, solve, type FigurePose, type V3 } from "@/lib/figure/solver";
import { useLightTheme } from "@/hooks/useLightTheme";
import type { Cuadro } from "@/data/poomsaeForms";

type Guion = { cuadros: Cuadro[]; final: FigurePose };

type Props = {
  pasos: Guion[];
  indice: number;
  repeticion: number;
  reproduciendo: boolean;
  velocidad: number;
  onFin: () => void;
  label: string;
  beltColor?: string;
  dan?: number;
  pausa?: number;
  camara?: V3;
  recorrido?: string;
  children?: ReactNode;
};

const suave = (k: number) => k * k * (3 - 2 * k);
const golpear = (k: number) => 1 - Math.pow(1 - k, 3);

function Actor({ pasos, indice, repeticion, reproduciendo, velocidad, onFin, beltColor, dan, pausa = 1.1 }: Props) {
  const oscuro = !useLightTheme();
  const fighter = useMemo(() => createFighter(beltColor, { oscuro, dan }), [beltColor, oscuro, dan]);
  useEffect(() => () => fighter.dispose(), [fighter]);
  const controls = useThree((state) => state.controls) as OrbitControlsImpl | null;
  const camera = useThree((state) => state.camera);
  const onda = useRef<THREE.Mesh>(null);
  const estado = useRef({
    pose: pasos[0]!.final,
    desde: pasos[0]!.final,
    cola: [] as Cuadro[],
    avance: 0,
    espera: 0,
    avisado: true,
    impacto: 0,
    punto: [0, 1, 0] as V3,
  });
  const anterior = useRef(-1);
  const foco = useMemo(() => new THREE.Vector3(), []);
  const salto = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const actual = estado.current;
    const paso = pasos[indice]!;
    const previo = pasos[indice - 1]?.final ?? pasos[0]!.final;
    const continua = anterior.current === indice - 1 && actual.cola.length === 0;
    actual.desde = continua ? actual.pose : previo;
    actual.cola = [...paso.cuadros];
    actual.avance = 0;
    actual.espera = 0;
    actual.avisado = false;
    anterior.current = indice;
  }, [indice, pasos, repeticion]);

  useFrame(({ clock }, bruto) => {
    const delta = Math.min(bruto, 0.05);
    const actual = estado.current;
    const cuadro = actual.cola[0];
    if (cuadro) {
      actual.avance += (delta * velocidad) / cuadro.duracion;
      const k = Math.min(1, actual.avance);
      actual.pose = blend(actual.desde, cuadro.pose, cuadro.golpe ? golpear(k) : suave(k));
      if (k >= 1) {
        if (cuadro.golpe) {
          const antes = solve(actual.desde);
          const ahora = solve(cuadro.pose);
          let mayor = 0;
          for (const punta of ["wristL", "wristR", "ankleL", "ankleR"] as const) {
            const viaje = Math.hypot(...ahora[punta].map((v, i) => v - antes[punta][i]!));
            if (viaje > mayor) {
              mayor = viaje;
              actual.punto = ahora[punta];
            }
          }
          actual.impacto = 1;
        }
        actual.desde = cuadro.pose;
        actual.cola.shift();
        actual.avance = 0;
      }
    } else if (!actual.avisado) {
      actual.espera += delta * velocidad;
      if (reproduciendo && actual.espera > pausa) {
        actual.avisado = true;
        onFin();
      }
    }

    const respira = Math.sin(clock.elapsedTime * 2) * 0.004;
    const pose = { ...actual.pose, center: [actual.pose.center[0], actual.pose.center[1] + respira, actual.pose.center[2]] as V3 };
    const joints = fighter.update(pose, clock.elapsedTime);

    if (onda.current) {
      actual.impacto = Math.max(0, actual.impacto - delta * 2.6);
      const material = onda.current.material as THREE.MeshBasicMaterial;
      material.opacity = actual.impacto * 0.85;
      onda.current.visible = actual.impacto > 0.01;
      onda.current.scale.setScalar(0.12 + (1 - actual.impacto) * 0.4);
      onda.current.position.set(...actual.punto);
      onda.current.quaternion.copy(camera.quaternion);
    }
    if (controls) {
      foco.set(joints.pelvis[0], 0.92, joints.pelvis[2]);
      salto.copy(foco).sub(controls.target).multiplyScalar(1 - Math.exp(-delta * 3.5));
      controls.target.add(salto);
      camera.position.add(salto);
    }
  });

  return (
    <>
      <primitive object={fighter.group} />
      <mesh ref={onda} visible={false}>
        <ringGeometry args={[0.72, 1, 40]} />
        <meshBasicMaterial color="#d8392f" transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}

/** Tatami de tinta con el esquema en H de los poomsae. */
function Tatami({ color, pasos }: { color?: string; pasos: Guion[] }) {
  const light = useLightTheme();
  const marcas = useMemo(() => {
    const puntos = pasos.map((paso) => [paso.final.center[0], paso.final.center[2]] as const);
    const zs = puntos.map((p) => p[1]);
    return { fondo: Math.max(...zs), puntos };
  }, [pasos]);
  const largo = Math.max(1.6, marcas.fondo);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow position={[0, -0.002, largo / 2]}>
        <circleGeometry args={[color ? 3.6 : 1.9, 64]} />
        <meshStandardMaterial color={light ? "#e6dcc6" : "#3d3638"} roughness={1} transparent opacity={0.94} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, largo / 2]}>
        <ringGeometry args={color ? [3.5, 3.56, 64] : [1.8, 1.84, 64]} />
        <meshBasicMaterial color="#a8342b" />
      </mesh>
      {color && (
        <group>
          {[0, largo / 2, largo].map((z) => (
            <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.002, z]} receiveShadow>
              <planeGeometry args={[4.4, 0.5]} />
              <meshStandardMaterial color={color} transparent opacity={0.5} roughness={1} />
            </mesh>
          ))}
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, largo / 2]} receiveShadow>
            <planeGeometry args={[0.5, largo + 0.5]} />
            <meshStandardMaterial color={color} transparent opacity={0.36} roughness={1} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function MovementStage(props: Props) {
  return (
    <LazyCanvas
      className="movement-stage"
      label={`${props.label}, modelo 3D interactivo`}
      shadows
      camera={{ position: props.camara ?? [1.5, 1.6, 3.2], fov: 36 }}
    >
      <hemisphereLight args={["#fff6e4", "#6d5a4a", 1.5]} />
      <directionalLight
        position={[2.5, 5, 3.5]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <Tatami color={props.recorrido} pasos={props.pasos} />
      <Actor {...props} />
      {props.children}
      <OrbitControls makeDefault enablePan={false} enableZoom={false} minDistance={1.8} maxDistance={7} maxPolarAngle={1.52} target={[0, 0.92, 0]} />
    </LazyCanvas>
  );
}

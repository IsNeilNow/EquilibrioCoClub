import { useFrame } from "@react-three/fiber";
import { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { MovementStage } from "./MovementStage";
import { DanEmblem } from "./dan/DanEmblem";
import { buildPose, type PoseInput } from "@/lib/figure/moves";

const listo: PoseInput = { stance: "naranhi", arms: "junbi" };
const pie = (arms: PoseInput["arms"], stance: PoseInput["stance"] = "apkubi", side: PoseInput["side"] = "L"): PoseInput => ({
  stance,
  front: "L",
  arms,
  side,
});
const patada = (kick: PoseInput["kick"], arms: PoseInput["arms"] = "guardia"): PoseInput => ({ kick, arms, side: "R" });
const grulla: PoseInput = { stance: "hakdari", front: "L", arms: "sanmak", side: "L" };
const jinete = (arms: PoseInput["arms"]): PoseInput => ({ stance: "juchum", arms });

/** Gestos inspirados en la poomsae de estudio de cada dan. */
const danGestures: PoseInput[][] = [
  [listo, pie("sonnal", "dwitkubi"), patada("cargaLado"), patada("yeop"), pie("sonnalAn"), pie("jireugi", "apkubi", "R")],
  [listo, pie("hecho"), pie("batangson"), grulla, jinete("sanmak"), jinete("cintura")],
  [listo, pie("araeHecho", "beom"), patada("rodilla"), patada("ap"), pie("jireugi", "apkubi", "R"), pie("sanmak", "dwitkubi"), patada("yeop")],
  [{ stance: "moa", arms: "junbi" }, pie("araeHecho", "naranhi"), patada("ap"), pie("sonnal", "dwitkubi"), pie("codo"), jinete("hecho")],
  [listo, pie("bakkatGoduro", "dwitkubi"), jinete("cintura"), jinete("jireugiYeop"), pie("punta"), jinete("hecho"), patada("ap")],
  [listo, pie("hansonnal", "dwitkubi"), pie("eolgul"), pie("jireugi", "apkubi", "R"), patada("ap"), grulla, patada("yeop")],
  [{ stance: "moa", arms: "boJumeok" }, pie("hecho", "beom"), pie("cruz", "naranhi"), pie("hansonnal"), pie("araeOtgoreo"), jinete("cruz")],
  [{ stance: "moa", arms: "boJumeok" }, pie("hecho"), pie("jireugiDu", "koa"), pie("araeHecho", "beom"), pie("sanmak", "sanmak"), patada("dollyo")],
  [{ stance: "moa", arms: "boJumeok" }, pie("sonnal", "dwitkubi"), pie("jebipoom"), grulla, patada("yeop"), pie("punta", "hakdari"), pie("cruz", "naranhi")],
];

const guiones = danGestures.map((gestos) =>
  gestos.map((input) => {
    const golpe = (Boolean(input.kick) && !/rodilla|carga/.test(input.kick!)) || /^(jireugi|punta|codo|jebi|sonnalAn)/.test(input.arms);
    const pose = buildPose(input);
    return { cuadros: [{ pose, duracion: golpe ? 0.32 : 0.8, golpe }], final: pose };
  }),
);

function Aura({ dan }: { dan: number }) {
  const anillos = useRef<THREE.Group>(null);
  const semillas = useRef<THREE.Group>(null);
  const hoja = useMemo(() => new THREE.IcosahedronGeometry(0.11, 1).scale(1.3, 0.6, 1.3), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    anillos.current?.children.forEach((anillo, index) => {
      const ciclo = (t * 0.16 + index / dan) % 1;
      anillo.position.y = 0.02 + ciclo * 2.1;
      anillo.rotation.z = t * (index % 2 ? 0.4 : -0.4);
      ((anillo as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.sin(ciclo * Math.PI) * 0.55;
    });
    semillas.current?.children.forEach((arbol, index) => {
      const angulo = (index / dan) * Math.PI * 2 + t * 0.18;
      arbol.position.set(Math.cos(angulo) * 1.45, 0, Math.sin(angulo) * 1.45);
      arbol.scale.setScalar(0.7 + Math.sin(t * 1.3 + index) * 0.06);
    });
  });
  return (
    <group key={dan}>
      <group ref={anillos}>
        {Array.from({ length: dan }, (_, index) => (
          <mesh key={index} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.95 + index * 0.02, 0.008, 6, 90, Math.PI * 1.72]} />
            <meshBasicMaterial color="#d8a441" transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
      <group ref={semillas}>
        {Array.from({ length: dan }, (_, index) => (
          <group key={index}>
            <mesh position-y={0.13} castShadow>
              <cylinderGeometry args={[0.018, 0.032, 0.28, 7]} />
              <meshStandardMaterial color="#7b5a38" />
            </mesh>
            {[[0, 0.38, 0, 1], [0.08, 0.28, 0.03, 0.75], [-0.08, 0.31, -0.02, 0.7]].map(([x, y, z, s]) => (
              <mesh key={x} geometry={hoja} position={[x!, y!, z!]} scale={s} castShadow>
                <meshStandardMaterial color={index === dan - 1 ? "#d8a441" : "#4f8f62"} flatShading roughness={0.85} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

export function DanScene({ dan, label }: { dan: number; label: string }) {
  const [indice, setIndice] = useState(0);
  const pasos = guiones[dan - 1]!;
  const avanzar = useCallback(() => setIndice((valor) => (valor + 1) % pasos.length), [pasos.length]);
  return (
    <MovementStage
      pasos={pasos}
      indice={indice}
      repeticion={0}
      reproduciendo
      velocidad={1}
      pausa={0.45}
      onFin={avanzar}
      label={label}
      camara={[1.3, 1.5, 4.4]}
      dan={dan}
    >
      <Aura dan={dan} />
      <DanEmblem key={dan} dan={dan} />
    </MovementStage>
  );
}

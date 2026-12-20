import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { LazyCanvas } from "./LazyCanvas";
import { useLightTheme } from "@/hooks/useLightTheme";

type Rama = { padre: number; desde: number; dir: THREE.Vector3; largo: number; radio: number; nace: number; punta: boolean };

/** Crecimiento del árbol en cada cinturón: de la semilla enterrada al pino sobre la roca. */
const CRECIMIENTO = [0, 0.15, 0.6, 0.8, 0.92, 1];
const FOLLAJE = ["#b9c46a", "#b9c46a", "#4f8f52", "#2f7a5b", "#c0392b", "#2d4a3a"];
const TRONCO = ["#8aa05a", "#8aa05a", "#7b5a38", "#6b4c32", "#5d3f2c", "#2a211c"];

const azar = (n: number) => {
  const v = Math.sin(n * 127.1 + 3.7) * 43758.5453;
  return v - Math.floor(v);
};
const tramo = (g: number, desde: number, dura: number) => {
  const k = Math.min(1, Math.max(0, (g - desde) / dura));
  return k * k * (3 - 2 * k);
};

function crearRamas() {
  const ramas: Rama[] = [];
  const brota = (padre: number, desde: number, dir: THREE.Vector3, largo: number, radio: number, nivel: number, nace: number) => {
    const yo = ramas.push({ padre, desde, dir, largo, radio, nace, punta: nivel >= 2 }) - 1;
    if (nivel === 3) return;
    const hijas = nivel === 0 ? 6 : 3;
    for (let i = 0; i < hijas; i += 1) {
      const semilla = yo * 7 + i * 3 + 1;
      const giro = (i / hijas) * Math.PI * 2 + azar(semilla) * 1.1 + nivel;
      const abre = 0.75 + azar(semilla + 1) * 0.5;
      const nueva = new THREE.Vector3(Math.cos(giro) * abre, 0.45 + azar(semilla + 2) * 0.5, Math.sin(giro) * abre)
        .addScaledVector(dir, 0.5)
        .normalize();
      const sitio = nivel === 0 ? 0.42 + (i / hijas) * 0.56 : 0.55 + (i / hijas) * 0.44;
      brota(yo, sitio, nueva, largo * (nivel === 0 ? 0.5 : 0.62) * (1 - (nivel === 0 ? i * 0.06 : 0)), radio * 0.52, nivel + 1, nace + 0.15 + sitio * 0.12);
    }
  };
  brota(-1, 0, new THREE.Vector3(0.05, 1, 0.02).normalize(), 1.55, 0.12, 0, 0.03);
  return ramas;
}

function Arbol({ etapa, dan }: { etapa: number; dan: number }) {
  const light = useLightTheme();
  const ramas = useMemo(crearRamas, []);
  const puntas = useMemo(() => ramas.flatMap((rama, index) => (rama.punta ? [index] : [])), [ramas]);
  const recursos = useMemo(
    () => ({
      rama: new THREE.CylinderGeometry(0.62, 1, 1, 8).translate(0, 0.5, 0),
      hoja: new THREE.IcosahedronGeometry(0.17, 1).scale(1.25, 0.62, 1.25),
      madera: new THREE.MeshStandardMaterial({ color: TRONCO[0], roughness: 0.9 }),
      verde: new THREE.MeshStandardMaterial({ color: FOLLAJE[0], roughness: 0.85, flatShading: true }),
      raiz: new THREE.MeshStandardMaterial({ color: "#a5774a", roughness: 1 }),
    }),
    [],
  );
  useEffect(() => () => Object.values(recursos).forEach((recurso) => recurso.dispose()), [recursos]);

  const troncos = useRef<THREE.InstancedMesh>(null);
  const hojas = useRef<THREE.InstancedMesh>(null);
  const raices = useRef<THREE.Group>(null);
  const semilla = useRef<THREE.Group>(null);
  const brote = useRef<THREE.Group>(null);
  const roca = useRef<THREE.Group>(null);
  const caida = useRef<THREE.Group>(null);
  const aro = useRef<THREE.Group>(null);
  const sol = useRef<THREE.Mesh>(null);
  const g = useRef(0);
  const aux = useMemo(() => new THREE.Object3D(), []);
  const puntosFin = useMemo(() => ramas.map(() => new THREE.Vector3()), [ramas]);
  const puntosIni = useMemo(() => ramas.map(() => new THREE.Vector3()), [ramas]);
  const arriba = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const color = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }, bruto) => {
    const delta = Math.min(bruto, 0.05);
    const t = clock.elapsedTime;
    const k = 1 - Math.exp(-delta * 1.9);
    g.current += (CRECIMIENTO[etapa]! - g.current) * k;
    const crecido = g.current;
    const negro = etapa === 5;
    const copa = 1 + (negro ? dan * 0.035 : 0);

    recursos.madera.color.lerp(color.set(etapa === 5 && !light ? "#6b5546" : TRONCO[etapa]!), k);
    recursos.verde.color.lerp(color.set(etapa === 5 && !light ? "#4d8468" : FOLLAJE[etapa]!), k);

    if (troncos.current) {
      const altura = 0.12 + tramo(crecido, 0.04, 0.75) * 0.88;
      ramas.forEach((rama, index) => {
        const vida = tramo(crecido, rama.nace + (rama.padre < 0 ? 0 : 0.1), 0.34);
        const inicio = puntosIni[index]!;
        if (rama.padre < 0) inicio.set(0, 0, 0);
        else inicio.lerpVectors(puntosIni[rama.padre]!, puntosFin[rama.padre]!, rama.desde);
        const largo = rama.largo * (rama.padre < 0 ? altura * (crecido > 0.05 ? 1 : 0.001) : vida);
        const viento = Math.sin(t * 1.1 + index) * 0.02 * (rama.padre < 0 ? 0.3 : 1);
        puntosFin[index]!.copy(rama.dir).multiplyScalar(largo).add(inicio);
        puntosFin[index]!.x += viento * largo * 2;
        aux.position.copy(inicio);
        aux.quaternion.setFromUnitVectors(arriba, puntosFin[index]!.clone().sub(inicio).normalize());
        const grueso = rama.radio * (0.28 + 0.72 * tramo(crecido, rama.nace, 0.8)) * (rama.padre < 0 ? copa : 1);
        aux.scale.set(grueso, Math.max(0.0001, largo), grueso);
        aux.updateMatrix();
        troncos.current!.setMatrixAt(index, aux.matrix);
      });
      troncos.current.instanceMatrix.needsUpdate = true;
    }
    if (hojas.current) {
      puntas.forEach((rama, index) => {
        const vida = tramo(crecido, ramas[rama]!.nace - 0.05, 0.24);
        aux.position.copy(puntosFin[rama]!);
        aux.position.y += 0.03;
        aux.rotation.set(0, index + Math.sin(t * 0.5 + index) * 0.2, Math.sin(t + index) * 0.08);
        aux.scale.setScalar(Math.max(0.0001, vida * (0.72 + azar(index) * 0.6) * copa));
        aux.updateMatrix();
        hojas.current!.setMatrixAt(index, aux.matrix);
      });
      hojas.current.instanceMatrix.needsUpdate = true;
    }
    if (semilla.current) {
      const vivo = 1 - tramo(crecido, 0.08, 0.2);
      semilla.current.scale.setScalar(Math.max(0.0001, vivo * (1 + Math.sin(t * 2.2) * 0.05)));
    }
    if (brote.current) {
      const vivo = tramo(crecido, 0.03, 0.1) * (1 - tramo(crecido, 0.26, 0.14));
      brote.current.scale.setScalar(Math.max(0.0001, vivo));
      brote.current.rotation.z = Math.sin(t * 1.4) * 0.06;
    }
    raices.current?.children.forEach((raiz, index) => {
      const vida = tramo(crecido, 0.05 + index * 0.05, 0.4) * (negro ? 1 + dan * 0.03 : 1);
      raiz.scale.set(0.4 + vida * 0.6, Math.max(0.0001, vida), 0.4 + vida * 0.6);
    });
    if (roca.current) {
      const meta = negro ? 1 : 0.0001;
      roca.current.scale.setScalar(roca.current.scale.x + (meta - roca.current.scale.x) * k);
    }
    caida.current?.children.forEach((hoja, index) => {
      const activa = etapa === 4 || (negro && index < dan);
      const ciclo = (t * 0.22 + index * 0.137) % 1;
      const giro = index * 2.4;
      hoja.position.set(Math.cos(giro) * (0.4 + index * 0.06) + Math.sin(t + index) * 0.1, 1.9 - ciclo * 1.9, Math.sin(giro) * (0.4 + index * 0.06));
      hoja.rotation.set(t + index, t * 0.7, index);
      hoja.scale.setScalar(activa ? 1 : 0.0001);
    });
    aro.current?.children.forEach((anillo, index) => {
      const meta = negro && index < dan ? 1 : 0.0001;
      anillo.scale.setScalar(anillo.scale.x + (meta - anillo.scale.x) * k);
      anillo.rotation.z = t * (index % 2 ? 0.2 : -0.2);
    });
    if (sol.current) {
      const alto = [0.5, 0.75, 1.6, 2.3, 0.55, 2.1][etapa]!;
      sol.current.position.y += (alto - sol.current.position.y) * k;
      (sol.current.material as THREE.MeshBasicMaterial).color.lerp(color.set(["#f7efdc", "#f3b93c", "#f6d98a", "#fff6dc", "#d6402f", "#e9e2d0"][etapa]!), k);
    }
  });

  return (
    <group position={[0, -0.8, 0]}>
      <mesh ref={sol} position={[-1.15, 0.5, -2.2]}>
        <circleGeometry args={[0.48, 48]} />
        <meshBasicMaterial color="#f7efdc" />
      </mesh>
      <mesh position={[0, -0.36, 0]} receiveShadow>
        <cylinderGeometry args={[1.5, 1.34, 0.7, 48]} />
        <meshStandardMaterial color={light ? "#6a4a33" : "#a37a58"} roughness={1} transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[1.5, 48]} />
        <meshStandardMaterial color="#8d9a62" roughness={1} transparent opacity={0.72} />
      </mesh>
      <group ref={semilla} position={[0, -0.3, 0]}>
        <mesh rotation={[0, 0, 0.5]} scale={[0.2, 0.28, 0.2]} renderOrder={2}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#f3e7c8" roughness={0.5} emissive="#f0d890" emissiveIntensity={0.35} />
        </mesh>
      </group>
      <group ref={brote}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.018, 0.026, 0.24, 8]} />
          <meshStandardMaterial color="#8fb04f" />
        </mesh>
        {[1, -1].map((lado) => (
          <mesh key={lado} position={[lado * 0.11, 0.25, 0]} rotation={[0, 0, lado * 0.55]} scale={[0.14, 0.03, 0.075]}>
            <sphereGeometry args={[1, 16, 10]} />
            <meshStandardMaterial color="#a8c95a" />
          </mesh>
        ))}
      </group>
      <group ref={raices} position={[0, -0.06, 0]}>
        {Array.from({ length: 8 }, (_, index) => (
          <group key={index} rotation={[0, index * 0.82, 0]}>
            <mesh rotation={[0, 0, Math.PI + 0.75 + azar(index) * 0.55]} scale={[0.042, 0.62, 0.042]} geometry={recursos.rama} material={recursos.raiz} />
          </group>
        ))}
      </group>
      <group ref={roca} position={[0, 0, 0]} scale={0.0001}>
        {([[0.46, 0.1, 0.28, 0.4], [-0.5, 0.08, 0.16, 0.34], [0.06, 0.05, 0.56, 0.28], [-0.1, 0.08, -0.5, 0.42]] as const).map(([x, y, z, s], index) => (
          <mesh key={index} position={[x, y, z]} rotation={[index, index * 2, 0]} scale={[s, s * 0.7, s]} castShadow>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={light ? "#4c4a4a" : "#85807b"} roughness={1} flatShading />
          </mesh>
        ))}
      </group>
      <instancedMesh ref={troncos} args={[recursos.rama, recursos.madera, ramas.length]} castShadow frustumCulled={false} />
      <instancedMesh ref={hojas} args={[recursos.hoja, recursos.verde, puntas.length]} castShadow frustumCulled={false} />
      <group ref={caida}>
        {Array.from({ length: 10 }, (_, index) => (
          <mesh key={index} scale={0.0001}>
            <sphereGeometry args={[0.035, 8, 6]} />
            <meshStandardMaterial color={etapa === 5 ? "#e8c15c" : "#c0392b"} emissive={etapa === 5 ? "#8a6414" : "#000000"} />
          </mesh>
        ))}
      </group>
      <group ref={aro} rotation={[Math.PI / 2, 0, 0]}>
        {Array.from({ length: 9 }, (_, index) => (
          <mesh key={index} position={[0, 0, -0.03 - index * 0.004]} scale={0.0001}>
            <torusGeometry args={[0.8 + index * 0.085, 0.011, 8, 72]} />
            <meshBasicMaterial color="#d8a441" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function GrowthTreeScene({ etapa, dan, label }: { etapa: number; dan: number; label: string }) {
  return (
    <LazyCanvas className="growth-tree__canvas" label={label} shadows camera={{ position: [0.5, 0.75, 6], fov: 37 }}>
      <hemisphereLight args={["#fff5e0", "#6d5a4a", 1.6]} />
      <directionalLight position={[2.4, 4.5, 3]} intensity={2.3} castShadow />
      <Arbol etapa={etapa} dan={dan} />
      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.5} minPolarAngle={1.2} maxPolarAngle={1.6} />
    </LazyCanvas>
  );
}

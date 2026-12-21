import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { LazyCanvas } from "./LazyCanvas";
import { useLightTheme } from "@/hooks/useLightTheme";
import { haloOutline, inkOutline } from "@/lib/figure/fighter";

export type InteractiveSymbolKind = "cobra" | "rosa" | "taegeuk";

const symbolColors = {
  ink: "#17130f",
  ivory: "#f4ead3",
  red: "#b9302a",
  deepRed: "#7d1f1c",
  gold: "#d8a441",
  green: "#3f6b4a",
};

function useInk(width: number) {
  const material = useMemo(() => inkOutline(width, symbolColors.ink), [width]);
  useEffect(() => () => material.dispose(), [material]);
  return material;
}

const haloCompartido = haloOutline(0.03, "#e3c995", 1.6);

function Inked({
  geometry,
  color,
  ink,
  roughness = 0.62,
  vertexColors = false,
  ...props
}: {
  geometry: THREE.BufferGeometry;
  color: string;
  ink: THREE.Material;
  roughness?: number;
  vertexColors?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number] | number;
}) {
  const light = useLightTheme();
  return (
    <group {...props}>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color={color} vertexColors={vertexColors} roughness={roughness} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geometry} material={ink} />
      {!light && <mesh geometry={geometry} material={haloCompartido} />}
    </group>
  );
}

const tramo = (points: [number, number][], at: number) => {
  for (let i = 1; i < points.length; i += 1) {
    const [x1, y1] = points[i]!;
    const [x0, y0] = points[i - 1]!;
    if (at <= x1) {
      const k = (at - x0) / (x1 - x0);
      return y0 + (y1 - y0) * (k * k * (3 - 2 * k));
    }
  }
  return points.at(-1)![1];
};

/** Cuerpo de la cobra: un solo volumen que se enrosca, se eleva y abre la capucha. */
function cobraBody() {
  const path: THREE.Vector3[] = [];
  for (let i = 0; i <= 26; i += 1) {
    const k = i / 26;
    const angle = -0.6 + k * Math.PI * 4.1;
    const radius = 0.98 - k * 0.5;
    path.push(new THREE.Vector3(Math.cos(angle) * radius, 0.1 + k * 0.34, Math.sin(angle) * radius * 0.86));
  }
  path.push(
    new THREE.Vector3(0.26, 0.62, -0.22),
    new THREE.Vector3(0.05, 0.94, -0.3),
    new THREE.Vector3(-0.03, 1.28, -0.2),
    new THREE.Vector3(0, 1.62, -0.08),
    new THREE.Vector3(0, 1.94, -0.06),
    new THREE.Vector3(0, 2.14, 0.02),
    new THREE.Vector3(0, 2.22, 0.16),
  );
  const curve = new THREE.CatmullRomCurve3(path);
  const rings = 260;
  const sides = 22;
  const width: [number, number][] = [[0, 0.015], [0.12, 0.1], [0.4, 0.165], [0.76, 0.15], [0.82, 0.16], [0.9, 0.52], [0.945, 0.46], [0.985, 0.17], [1, 0.15]];
  const depth: [number, number][] = [[0, 0.015], [0.12, 0.1], [0.4, 0.165], [0.76, 0.15], [0.84, 0.12], [0.9, 0.085], [0.95, 0.09], [0.985, 0.12], [1, 0.12]];
  const side = new THREE.Vector3(1, 0, 0);
  const frames: { point: THREE.Vector3; side: THREE.Vector3; face: THREE.Vector3 }[] = [];
  for (let i = rings; i >= 0; i -= 1) {
    const tangent = curve.getTangentAt(i / rings);
    side.addScaledVector(tangent, -side.dot(tangent)).normalize();
    const face = new THREE.Vector3().crossVectors(side, tangent).normalize();
    frames[i] = { point: curve.getPointAt(i / rings), side: side.clone(), face };
  }
  const positions: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  const scale = new THREE.Color("#1b191b");
  const dark = new THREE.Color("#45392f");
  const belly = new THREE.Color("#efd5a0");
  const band = new THREE.Color("#b9823f");
  const color = new THREE.Color();
  frames.forEach((frame, ring) => {
    const at = ring / rings;
    const w = tramo(width, at);
    const d = tramo(depth, at);
    for (let s = 0; s <= sides; s += 1) {
      const angle = (s / sides) * Math.PI * 2;
      const x = Math.sin(angle);
      const z = Math.cos(angle);
      const curl = w > 0.2 ? Math.abs(x) ** 3 * 0.1 : 0;
      const point = frame.point
        .clone()
        .addScaledVector(frame.side, x * w)
        .addScaledVector(frame.face, z * d + curl);
      positions.push(point.x, point.y, point.z);
      const front = z > 0.35;
      const ringBand = Math.floor(ring / 4) % 2 === 0;
      const diamond = Math.sin(ring * 0.42) * Math.cos(angle * 2) > 0.35;
      color.copy(front && at > 0.6 ? (ringBand ? belly : band) : diamond ? dark : scale);
      if (w > 0.26 && Math.abs(x) > 0.72) color.copy(scale);
      colors.push(color.r, color.g, color.b);
      if (ring < rings && s < sides) {
        const a = ring * (sides + 1) + s;
        index.push(a, a + 1, a + sides + 1, a + 1, a + sides + 2, a + sides + 1);
      }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function Cobra() {
  const ink = useInk(0.014);
  const group = useRef<THREE.Group>(null);
  const tongue = useRef<THREE.Group>(null);
  const shapes = useMemo(() => {
    const skull = new THREE.SphereGeometry(0.2, 28, 18);
    const position = skull.attributes.position!;
    for (let i = 0; i < position.count; i += 1) {
      const z = position.getZ(i);
      const taper = 1 - Math.max(0, z) * 1.7;
      position.setXYZ(i, position.getX(i) * 1.12 * taper, position.getY(i) * (0.66 - Math.max(0, z) * 0.6), z * 1.65);
    }
    skull.computeVertexNormals();
    return {
      body: cobraBody(),
      skull,
      eye: new THREE.SphereGeometry(0.036, 14, 10),
      pupil: new THREE.SphereGeometry(0.02, 10, 8),
      brow: new THREE.SphereGeometry(0.06, 14, 8),
      fang: new THREE.ConeGeometry(0.014, 0.11, 8),
      fork: new THREE.CylinderGeometry(0.006, 0.009, 0.2, 6),
    };
  }, []);
  useEffect(() => () => Object.values(shapes).forEach((shape) => shape.dispose()), [shapes]);

  useFrame(({ clock, pointer }) => {
    const time = clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(time * 0.7) * 0.16 + pointer.x * 0.35;
      group.current.rotation.z = Math.sin(time * 1.1) * 0.025;
    }
    if (tongue.current) {
      const flick = Math.max(0, Math.sin(time * 1.7)) ** 6;
      tongue.current.scale.z = 0.05 + flick;
      tongue.current.rotation.x = Math.sin(time * 22) * 0.18 * flick;
    }
  });

  return (
    <group ref={group} position={[0, -1.16, 0]}>
      <Inked geometry={shapes.body} color="#ffffff" ink={ink} roughness={0.34} vertexColors />
      <group position={[0, 2.22, 0.26]} rotation={[0.16, 0, 0]}>
        <Inked geometry={shapes.skull} color="#1f1c1e" roughness={0.34} ink={ink} />
        <Inked geometry={shapes.skull} color="#efd5a0" ink={ink} position={[0, -0.075, -0.01]} scale={[0.86, 0.5, 0.9]} />
        {[1, -1].map((sign) => (
          <group key={sign}>
            <mesh geometry={shapes.eye} position={[sign * 0.135, 0.045, 0.14]}>
              <meshStandardMaterial color={symbolColors.gold} emissive={symbolColors.gold} emissiveIntensity={0.45} />
            </mesh>
            <mesh geometry={shapes.pupil} position={[sign * 0.152, 0.047, 0.163]} scale={[0.5, 1.3, 0.8]}>
              <meshBasicMaterial color={symbolColors.ink} />
            </mesh>
            <Inked geometry={shapes.brow} color="#0f0d0e" ink={ink} position={[sign * 0.11, 0.088, 0.13]} rotation={[0.25, sign * 0.25, sign * 0.5]} scale={[1, 0.36, 1.35]} />
            <mesh geometry={shapes.fang} position={[sign * 0.05, -0.12, 0.23]} rotation={[Math.PI, 0, 0]}>
              <meshStandardMaterial color={symbolColors.ivory} />
            </mesh>
          </group>
        ))}
        <group ref={tongue} position={[0, -0.075, 0.28]}>
          <mesh geometry={shapes.fork} position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
            <meshBasicMaterial color={symbolColors.red} />
          </mesh>
          {[1, -1].map((sign) => (
            <mesh key={sign} geometry={shapes.fork} position={[sign * 0.018, 0, 0.21]} rotation={[Math.PI / 2, 0, -sign * 0.4]} scale={[0.7, 0.5, 0.7]}>
              <meshBasicMaterial color={symbolColors.red} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

function petalGeometry(scale: number) {
  const rows = 10;
  const columns = 10;
  const positions: number[] = [];
  const index: number[] = [];
  for (let r = 0; r <= rows; r += 1) {
    const v = r / rows;
    const half = Math.sin(Math.PI * (0.1 + v * 0.74)) ** 0.75 * 0.34 * scale;
    for (let c = 0; c <= columns; c += 1) {
      const u = (c / columns) * 2 - 1;
      const cup = (1 - u * u) * 0.17 * scale;
      const lip = Math.max(0, v - 0.72) ** 2 * 1.5 * scale;
      positions.push(
        u * half,
        v * 0.72 * scale - u * u * v * 0.07 * scale,
        Math.sin(v * Math.PI * 0.62) * 0.14 * scale + cup * 0.75 + lip - 0.12 * scale,
      );
      if (r < rows && c < columns) {
        const a = r * (columns + 1) + c;
        index.push(a, a + 1, a + columns + 1, a + 1, a + columns + 2, a + columns + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function leafGeometry() {
  const geometry = petalGeometry(0.95);
  geometry.scale(0.72, 1, 0.55);
  return geometry;
}

const petalList = Array.from({ length: 24 }, (_, index) => {
  const k = index / 23;
  return {
    angle: index * 2.39996,
    lean: 0.02 + k ** 1.25 * 1.02,
    radius: 0.008 + k * 0.075,
    height: -k * 0.1,
    size: Math.min(3, Math.floor(k * 4)),
    shade: k,
  };
});

function Rosa() {
  const ink = useInk(0.008);
  const group = useRef<THREE.Group>(null);
  const petals = useRef<(THREE.Group | null)[]>([]);
  const shapes = useMemo(() => {
    const stem = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.1, -1.5, 0),
      new THREE.Vector3(-0.06, -0.95, 0.04),
      new THREE.Vector3(0.05, -0.4, 0),
      new THREE.Vector3(0, 0.1, 0),
    ]);
    return {
      petals: [0.62, 0.8, 0.98, 1.12].map(petalGeometry),
      stem: new THREE.TubeGeometry(stem, 40, 0.036, 10),
      thorn: new THREE.ConeGeometry(0.03, 0.14, 8).translate(0, 0.07, 0),
      leaf: leafGeometry(),
      cup: new THREE.SphereGeometry(0.1, 14, 10),
    };
  }, []);
  useEffect(
    () => () => {
      shapes.petals.forEach((shape) => shape.dispose());
      [shapes.stem, shapes.thorn, shapes.leaf, shapes.cup].forEach((shape) => shape.dispose());
    },
    [shapes],
  );

  useFrame(({ clock, pointer }) => {
    const time = clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = time * 0.22;
      group.current.rotation.z = Math.sin(time * 0.8) * 0.03 - pointer.x * 0.08;
    }
    const bloom = 0.78 + Math.sin(time * 0.8) * 0.2;
    petals.current.forEach((petal, index) => {
      if (petal) petal.rotation.x = petalList[index]!.lean * bloom;
    });
  });

  const inner = new THREE.Color("#8d1a1d");
  const outer = new THREE.Color("#d8453c");
  return (
    <group ref={group} position={[0, 0.34, 0]} rotation={[0.3, 0, 0]}>
      {petalList.map((petal, index) => (
        <group key={index} rotation={[0, petal.angle, 0]} position={[0, petal.height, 0]}>
          <group ref={(node) => { petals.current[index] = node; }} position={[0, 0, petal.radius]}>
            <Inked geometry={shapes.petals[petal.size]!} color={`#${inner.clone().lerp(outer, petal.shade).getHexString()}`} ink={ink} />
          </group>
        </group>
      ))}
      <Inked geometry={shapes.cup} color={symbolColors.green} ink={ink} position={[0, -0.09, 0]} scale={[1.2, 0.9, 1.2]} />
      {[0, 1, 2, 3, 4].map((sepal) => (
        <group key={sepal} rotation={[0, (sepal / 5) * Math.PI * 2, 0]} position={[0, -0.1, 0]}>
          <Inked geometry={shapes.leaf} color={symbolColors.green} ink={ink} rotation={[1.9, 0, 0]} scale={[0.34, 0.52, 0.5]} />
        </group>
      ))}
      <Inked geometry={shapes.stem} color={symbolColors.green} ink={ink} />
      {([[-0.02, -0.42, 1.2], [0.02, -0.66, -1.2], [-0.05, -0.9, 1.1], [0.0, -1.18, -1.1]] as const).map(([x, y, tilt]) => (
        <Inked key={y} geometry={shapes.thorn} color="#8a5a34" ink={ink} position={[x, y, 0.02]} rotation={[0, 0, tilt]} />
      ))}
      <Inked geometry={shapes.leaf} color={symbolColors.green} ink={ink} position={[0.02, -0.56, 0]} rotation={[0.5, 0.6, -1.05]} />
      <Inked geometry={shapes.leaf} color="#4d7f58" ink={ink} position={[-0.03, -0.82, 0]} rotation={[0.4, -0.5, 1.1]} scale={0.86} />
    </group>
  );
}

function crescent(radius: number, thickness: number, from: number, to: number) {
  const shape = new THREE.Shape();
  const steps = 48;
  const outer: THREE.Vector2[] = [];
  const inner: THREE.Vector2[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const k = i / steps;
    const angle = from + (to - from) * k;
    const body = thickness * Math.sin(Math.PI * Math.min(1, 0.04 + k * 0.96)) ** 0.8;
    outer.push(new THREE.Vector2(Math.cos(angle), Math.sin(angle)).multiplyScalar(radius + body / 2));
    inner.push(new THREE.Vector2(Math.cos(angle), Math.sin(angle)).multiplyScalar(radius - body / 2));
  }
  shape.setFromPoints([...outer, ...inner.reverse()]);
  return new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 2 });
}

const aspas = [
  { radius: 1.04, thickness: 0.15, from: 0.2, to: 3.5, color: symbolColors.ink, speed: 0.34 },
  { radius: 1.06, thickness: 0.12, from: 3.5, to: 6.1, color: symbolColors.red, speed: 0.34 },
  { radius: 1.27, thickness: 0.17, from: 1.5, to: 4.4, color: symbolColors.red, speed: -0.2 },
  { radius: 1.27, thickness: 0.14, from: 4.8, to: 7.4, color: symbolColors.ink, speed: -0.2 },
] as const;

function Taegeuk() {
  const ink = useInk(0.012);
  const disc = useRef<THREE.Group>(null);
  const blades = useRef<(THREE.Group | null)[]>([]);
  const shapes = useMemo(() => {
    const half = new THREE.Shape();
    half.absarc(0, 0, 0.88, -Math.PI / 2, Math.PI / 2, false);
    half.absarc(0, 0.44, 0.44, Math.PI / 2, (Math.PI * 3) / 2, false);
    half.absarc(0, -0.44, 0.44, Math.PI / 2, -Math.PI / 2, true);
    return {
      half: new THREE.ExtrudeGeometry(half, { depth: 0.16, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.035, bevelSegments: 3, curveSegments: 40 }).translate(0, 0, -0.08),
      dot: new THREE.CylinderGeometry(0.12, 0.12, 0.27, 28).rotateX(Math.PI / 2),
      blades: aspas.map(({ radius, thickness, from, to }) => crescent(radius, thickness, from, to)),
    };
  }, []);
  useEffect(
    () => () => {
      shapes.half.dispose();
      shapes.dot.dispose();
      shapes.blades.forEach((shape) => shape.dispose());
    },
    [shapes],
  );

  useFrame(({ clock, pointer }, delta) => {
    if (disc.current) {
      disc.current.rotation.z -= delta * 0.45;
      disc.current.rotation.y = pointer.x * 0.4;
    }
    blades.current.forEach((blade, index) => {
      if (!blade) return;
      blade.rotation.z += delta * aspas[index]!.speed;
      blade.rotation.y = Math.sin(clock.elapsedTime * 0.7 + index) * 0.16;
    });
  });

  return (
    <group rotation={[-0.12, 0, 0]}>
      <group ref={disc}>
        <Inked geometry={shapes.half} color={symbolColors.ivory} ink={ink} />
        <Inked geometry={shapes.half} color="#26211d" ink={ink} rotation={[0, 0, Math.PI]} />
        <mesh geometry={shapes.dot} position={[0, -0.44, 0]}>
          <meshStandardMaterial color="#26211d" roughness={0.6} />
        </mesh>
        <mesh geometry={shapes.dot} position={[0, 0.44, 0]}>
          <meshStandardMaterial color={symbolColors.ivory} roughness={0.6} />
        </mesh>
      </group>
      {aspas.map((blade, index) => (
        <group key={index} ref={(node) => { blades.current[index] = node; }}>
          <Inked geometry={shapes.blades[index]!} color={blade.color === symbolColors.ink ? "#26211d" : blade.color} ink={ink} position={[0, 0, -0.04]} />
        </group>
      ))}
    </group>
  );
}

const pisos = ["#7d1f1c", "#b9302a", "#c9762f", "#d8a441", "#f0e3c4"];

function etiqueta(texto: string, fondo: string, numero: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d")!;
  context.fillStyle = fondo;
  context.fillRect(0, 0, 512, 128);
  context.fillStyle = numero > 2 ? symbolColors.ink : symbolColors.ivory;
  context.globalAlpha = 0.5;
  context.fillRect(0, 8, 512, 4);
  context.fillRect(0, 116, 512, 4);
  context.globalAlpha = 1;
  context.textAlign = "center";
  context.textBaseline = "middle";
  let size = 62;
  const limite = 512 * (0.8 - numero * 0.03);
  do {
    context.font = `600 ${size}px Oswald, Impact, sans-serif`;
    size -= 2;
  } while (context.measureText(texto).width > limite && size > 20);
  context.fillText(texto, 256, 68);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.set(4, 1);
  texture.anisotropy = 4;
  return texture;
}

function Piso({ index, total, texto, activo, onSelect }: { index: number; total: number; texto: string; activo: number; onSelect: (index: number) => void }) {
  const group = useRef<THREE.Group>(null);
  const ink = useInk(0.014);
  const alto = 0.46;
  const radio = (nivel: number) => 1.72 - (nivel / total) * 1.5;
  const color = pisos[index]!;
  const shapes = useMemo(() => {
    const bottom = radio(index);
    const top = radio(index + 0.86);
    return {
      wall: new THREE.CylinderGeometry(top, bottom, alto, 4, 1, true).rotateY(Math.PI / 4),
      caps: new THREE.CylinderGeometry(top * 0.999, bottom * 0.999, alto * 0.998, 4).rotateY(Math.PI / 4),
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, total]);
  const texture = useMemo(() => etiqueta(texto, color, index), [texto, color, index]);
  useEffect(() => () => { shapes.wall.dispose(); shapes.caps.dispose(); texture.dispose(); }, [shapes, texture]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const abierto = index > activo ? 0.2 : index < activo ? -0.05 : 0.07;
    const base = -1.15 + index * (alto + 0.015) + abierto;
    const k = 1 - Math.exp(-delta * 7);
    group.current.position.y += (base - group.current.position.y) * k;
    const scale = index === activo ? 1.07 + Math.sin(clock.elapsedTime * 2.4) * 0.008 : 1;
    group.current.scale.x += (scale - group.current.scale.x) * k;
    group.current.scale.z = group.current.scale.x;
    const giro = index === activo ? Math.sin(clock.elapsedTime * 0.9) * 0.07 : 0;
    group.current.rotation.y += (giro - group.current.rotation.y) * k;
  });

  return (
    <group
      ref={group}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(index);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
    >
      <mesh geometry={shapes.caps}>
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh geometry={shapes.wall} scale={[1.002, 1, 1.002]} castShadow>
        <meshStandardMaterial map={texture} roughness={0.7} emissive={color} emissiveIntensity={index === activo ? 0.35 : 0} />
      </mesh>
      <mesh geometry={shapes.caps} material={ink} />
    </group>
  );
}

const Luces = () => (
  <>
    <hemisphereLight args={["#fff5e0", "#7a5f4c", 1.7]} />
    <directionalLight position={[2.6, 4, 4]} intensity={2.3} color="#fff0d8" />
  </>
);

export function InteractiveSymbolScene({ kind, label }: { kind: InteractiveSymbolKind; label: string }) {
  return (
    <div className="symbol-stage">
      <LazyCanvas
        key={kind}
        className="symbol-stage__canvas"
        label={`${label}, modelo 3D interactivo`}
        camera={{ position: kind === "cobra" ? [0.5, 0.7, 4.9] : [0, 0.3, 4.7], fov: 36 }}
      >
        <Luces />
        {kind === "cobra" && <Cobra />}
        {kind === "rosa" && <Rosa />}
        {kind === "taegeuk" && <Taegeuk />}
        <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={0.8} maxPolarAngle={2} />
      </LazyCanvas>
      <span className="symbol-stage__hint">Arrastra para explorar</span>
    </div>
  );
}

/** Pirámide de prioridades: el primer nivel es la cima. */
export function PyramidScene({ niveles, activo, onSelect }: { niveles: string[]; activo: number; onSelect: (index: number) => void }) {
  return (
    <div className="symbol-stage symbol-stage--pyramid">
      <LazyCanvas
        className="symbol-stage__canvas"
        label="Pirámide del equilibrio, modelo 3D interactivo"
        camera={{ position: [2.6, 1.5, 6], fov: 38 }}
      >
        <Luces />
        {niveles.map((texto, nivel) => (
          <Piso
            key={texto}
            index={niveles.length - 1 - nivel}
            total={niveles.length}
            texto={texto}
            activo={niveles.length - 1 - activo}
            onSelect={() => onSelect(nivel)}
          />
        ))}
        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.7} minPolarAngle={0.9} maxPolarAngle={1.6} />
      </LazyCanvas>
      <span className="symbol-stage__hint">Toca un nivel · arrastra para girar</span>
    </div>
  );
}

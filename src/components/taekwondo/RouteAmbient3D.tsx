import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useLightTheme } from "@/hooks/useLightTheme";

/** 0 inicio · 1 fundación (hanok) · 2 vocabulario (bambú) · 3 poomsae (taegeuk) · 4 logros (grullas) */
function escenaDe(pathname: string, seccion: string) {
  if (pathname.includes("/fundacion")) return 1;
  if (pathname.includes("/vocabulario")) return 2;
  if (pathname.includes("/poomsae")) return 3;
  if (pathname.includes("/logros")) return 4;
  if (seccion === "history") return 1;
  if (seccion === "world") return 4;
  return 0;
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime, uScroll, uAspect, uScene, uLight, uFade;

  float hash(float n) { return fract(sin(n * 91.345) * 47453.545); }
  float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.545); }
  float noise1(float x) {
    float i = floor(x), f = fract(x);
    return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f));
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
  }
  float ridge(float x, float seed) {
    float h = noise1(x * 1.1 + seed) * 0.6;
    h += noise1(x * 2.7 + seed * 2.0) * 0.26;
    h += noise1(x * 7.0 + seed * 3.0) * 0.08;
    return h + noise1(x * 19.0 + seed) * 0.025;
  }
  float is(float scene) { return 1.0 - step(0.5, abs(uScene - scene)); }

  void main() {
    vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y - 0.5);
    float grain = noise2(gl_FragCoord.xy * 0.6) * 0.5 + noise2(gl_FragCoord.xy * vec2(0.06, 0.9)) * 0.5;
    vec3 paper = mix(vec3(0.052, 0.055, 0.07), vec3(0.945, 0.915, 0.85), uLight);
    vec3 wash = mix(vec3(0.15, 0.15, 0.175), vec3(0.79, 0.765, 0.71), uLight);
    vec3 red = mix(vec3(0.5, 0.09, 0.075), vec3(0.78, 0.2, 0.15), uLight);
    vec3 color = paper + (grain - 0.5) * 0.018;
    float drift = uTime * 0.006;

    vec2 sun = vec2(uAspect * 0.3, 0.24 - uScroll * 0.34);
    float size = 0.15;
    if (is(1.0) > 0.5) { sun = vec2(-uAspect * 0.3, 0.2 - uScroll * 0.2); size = 0.12; }
    if (is(3.0) > 0.5) { sun = vec2(0.0, 0.02); size = 0.0; }
    if (is(4.0) > 0.5) { sun = vec2(uAspect * 0.18, 0.1 - uScroll * 0.16); size = 0.24; }
    float rough = (noise2(p * 34.0) - 0.5) * 0.004;
    float edge = length(p - sun) + rough;
    float brush = 0.72 + 0.28 * noise2(vec2(p.x * 8.0, p.y * 70.0));
    color = mix(color, red, smoothstep(size, size - 0.006, edge) * mix(0.8, 0.5, uLight) * brush * step(0.01, size));
    color += red * 0.2 * exp(-edge * 4.2) * step(0.01, size);

    if (is(3.0) > 0.5) {
      float a = uTime * 0.05 + uScroll * 2.0;
      vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
      float r = length(q) + rough * 0.6;
      float R = 0.33;
      float yang = step(0.0, q.x);
      yang = length(q - vec2(0.0, R * 0.5)) < R * 0.5 ? 1.0 : yang;
      yang = length(q + vec2(0.0, R * 0.5)) < R * 0.5 ? 0.0 : yang;
      float inside = smoothstep(R, R - 0.004, r);
      color = mix(color, mix(wash, red, yang), inside * 0.34 * brush);
      float ring = smoothstep(0.012, 0.0, abs(r - 0.375 - 0.006 * noise1(atan(q.y, q.x) * 5.0)));
      color = mix(color, wash * 1.6, ring * 0.5);
      float turn = -uTime * 0.03;
      vec2 t = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p;
      float sector = floor(atan(t.y, t.x) / 0.7853982 + 0.5);
      float g = -sector * 0.7853982;
      vec2 s = mat2(cos(g), sin(g), -sin(g), cos(g)) * t;
      float row = floor((s.x - 0.415) / 0.028);
      float within = step(0.0, row) * step(row, 2.0) * step(fract((s.x - 0.415) / 0.028), 0.62) * step(abs(s.y), 0.06);
      float broken = step(0.5, fract((sector + 8.0) / pow(2.0, row + 1.0)));
      within *= mix(1.0, step(0.011, abs(s.y)), broken);
      color = mix(color, wash * 1.75, within * 0.5);
    }

    for (int i = 0; i < 4; i++) {
      float k = float(i);
      float depth = k / 3.0;
      float lift = uScroll * (0.05 + depth * 0.14);
      float low = is(3.0) * 0.16 + is(2.0) * 0.12;
      float h = ridge(p.x * (0.9 + depth * 0.5) + drift * (1.0 + k) + k * 7.3 + uScene * 13.0, k * 4.1 + 2.0);
      float top = -0.36 - depth * 0.1 - low + h * (0.52 - depth * 0.2) + lift;
      float body = smoothstep(top + 0.004, top - 0.004, p.y);
      float fade = exp(-(top - p.y) * (4.6 - depth * 1.4));
      float texture2 = 0.74 + 0.26 * noise2(vec2(p.x * 26.0 + k * 9.0, p.y * 60.0));
      vec3 tone = mix(wash, mix(vec3(0.085, 0.087, 0.105), vec3(0.68, 0.655, 0.6), uLight), depth);
      color = mix(color, tone, body * fade * texture2 * 0.92);
    }

    if (is(1.0) > 0.5) {
      for (int i = 0; i < 2; i++) {
        float k = float(i);
        vec2 c = p - vec2(uAspect * (0.3 - k * 0.14), -0.3 + k * 0.13 + uScroll * 0.1);
        float w = 0.34 - k * 0.12;
        float x = abs(c.x) / w;
        float eave = pow(x, 3.0) * 0.06;
        float roof = step(x, 1.0) * step(eave, c.y) * step(c.y, 0.1 * (1.0 - pow(x, 0.8)) + 0.022 + eave);
        float wall = step(x, 0.72) * step(-0.14, c.y) * step(c.y, eave);
        float posts = step(0.9, fract(c.x / w * 3.1 + 0.55));
        color = mix(color, mix(vec3(0.035, 0.036, 0.045), vec3(0.56, 0.54, 0.5), uLight), roof * 0.9);
        color = mix(color, mix(red * 0.8, wash, 0.35), wall * (0.22 + posts * 0.55) * mix(1.0, 0.4, uLight));
      }
    }

    if (is(2.0) > 0.5) {
      for (int i = 0; i < 7; i++) {
        float k = float(i);
        float side = mod(k, 2.0) < 0.5 ? -1.0 : 1.0;
        float x0 = side * uAspect * (0.5 - 0.045 * floor(k / 2.0) - hash(k + 3.0) * 0.02);
        float sway = sin(uTime * 0.35 + k) * 0.008 * (p.y + 0.5);
        float d = abs(p.x - x0 - sway - side * (p.y * 0.02));
        float node = fract(p.y * (2.6 + hash(k)) + hash(k * 2.0) + uScroll * 0.6);
        float width = 0.0075 + hash(k + 9.0) * 0.005 + smoothstep(0.03, 0.0, node) * 0.0025;
        float stalk = smoothstep(width, width - 0.0025, d) * smoothstep(0.0, 0.02, abs(node - 0.01));
        color = mix(color, mix(wash * 1.25, vec3(0.2, 0.3, 0.24), 0.4), stalk * (0.3 + 0.35 * hash(k + 1.0)));
      }
    }

    if (is(4.0) > 0.5) {
      for (int i = 0; i < 6; i++) {
        float k = float(i);
        vec2 c = p - vec2(mod(uTime * (0.012 + hash(k) * 0.008) + hash(k + 2.0) * 3.0, uAspect + 0.4) - uAspect * 0.5 - 0.2, 0.06 + hash(k + 5.0) * 0.36);
        float s = 0.035 + hash(k + 7.0) * 0.03;
        c /= s;
        float flap = sin(uTime * 2.2 + k * 2.0) * 0.35;
        float wing = abs(c.y - abs(c.x) * (0.5 + flap) * (1.0 - abs(c.x) * 0.45));
        float bird = smoothstep(0.12 * (1.1 - abs(c.x)), 0.0, wing) * step(abs(c.x), 1.0);
        bird = max(bird, smoothstep(0.1, 0.05, length(c * vec2(0.34, 1.0) - vec2(0.1, 0.0))));
        color = mix(color, mix(vec3(0.82, 0.78, 0.7), vec3(0.16), uLight), bird * 0.7);
      }
    }

    float mist = noise2(vec2(p.x * 1.6 - uTime * 0.02, p.y * 5.0)) * smoothstep(0.1, -0.35, p.y);
    color = mix(color, paper, mist * 0.42);
    color *= 1.0 - 0.22 * dot(p / vec2(uAspect, 1.0), p / vec2(uAspect, 1.0)) * (1.0 - uLight);
    gl_FragColor = vec4(mix(paper, color, uFade), 1.0);
  }
`;

function Paisaje({ scene, light }: { scene: number; light: boolean }) {
  const { size } = useThree();
  const scroll = useRef(0);
  const material = useRef<THREE.ShaderMaterial>(null);
  const iniciales = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAspect: { value: 1 },
      uScene: { value: 0 },
      uLight: { value: 0 },
      uFade: { value: 0 },
    }),
    [],
  );
  useFrame(({ clock }, delta) => {
    const uniforms = material.current?.uniforms;
    if (!uniforms) return;
    const suave = 1 - Math.exp(-delta * 5);
    const limite = document.documentElement.scrollHeight - window.innerHeight;
    const destino = limite > 0 ? window.scrollY / limite : 0;
    scroll.current += (destino - scroll.current) * suave;
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uScroll.value = scroll.current;
    uniforms.uAspect.value = size.width / size.height;
    const cambia = uniforms.uScene.value !== scene;
    uniforms.uFade.value += ((cambia ? 0 : 1) - uniforms.uFade.value) * suave;
    if (cambia && uniforms.uFade.value < 0.04) uniforms.uScene.value = scene;
    uniforms.uLight.value += ((light ? 1 : 0) - uniforms.uLight.value) * suave;
  });
  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={iniciales} depthWrite={false} depthTest={false} toneMapped={false} />
    </mesh>
  );
}

const PETALOS = 34;

function Petalos() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.09);
    shape.quadraticCurveTo(0.075, -0.01, 0.02, 0.09);
    shape.lineTo(0, 0.07);
    shape.lineTo(-0.02, 0.09);
    shape.quadraticCurveTo(-0.075, -0.01, 0, -0.09);
    return new THREE.ShapeGeometry(shape, 6);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const datos = useMemo(
    () =>
      Array.from({ length: PETALOS }, (_, i) => {
        const azar = (n: number) => Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
        return { x: azar(1) * 16 - 8, y: azar(2) * 9, z: azar(3) * -3, v: 0.16 + azar(4) * 0.22, f: azar(5) * 6, s: 0.7 + azar(6) * 0.9 };
      }),
    [],
  );
  const aux = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.elapsedTime;
    datos.forEach((p, i) => {
      aux.position.set(p.x + Math.sin(t * 0.4 + p.f) * 0.7, 4.5 - ((p.y + t * p.v) % 9), p.z);
      aux.rotation.set(t * p.v * 2 + p.f, t * 0.5 + p.f, Math.sin(t * 0.7 + p.f));
      aux.scale.setScalar(p.s);
      aux.updateMatrix();
      mesh.current!.setMatrixAt(i, aux.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, PETALOS]} frustumCulled={false}>
      <meshBasicMaterial color="#b5403a" transparent opacity={0.5} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

const SILABAS = ["한", "글", "말", "태", "권", "도", "품", "새", "예", "의", "인", "내"];

function Silabas({ light }: { light: boolean }) {
  const group = useRef<THREE.Group>(null);
  const textures = useMemo(
    () =>
      SILABAS.map((silaba) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 128;
        const context = canvas.getContext("2d")!;
        context.font = "900 96px 'Noto Serif KR', Batang, serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillStyle = "#fff";
        context.fillText(silaba, 64, 70);
        return new THREE.CanvasTexture(canvas);
      }),
    [],
  );
  useEffect(() => () => textures.forEach((texture) => texture.dispose()), [textures]);
  useFrame(({ clock }) => {
    group.current?.children.forEach((sprite, i) => {
      const t = clock.elapsedTime * 0.12 + i * 0.83;
      sprite.position.y = 4.2 - ((t * 1.1 + i * 0.7) % 8.4);
      sprite.position.x = (i % 2 ? 1 : -1) * (4.6 + ((i * 37) % 10) * 0.2) + Math.sin(t * 2) * 0.25;
    });
  });
  return (
    <group ref={group}>
      {textures.map((texture, index) => (
        <sprite key={SILABAS[index]} scale={0.6 + (index % 3) * 0.28}>
          <spriteMaterial map={texture} color={light ? "#6b5c4c" : "#c9b79c"} transparent opacity={0.2} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

/** Treinta cuadros por segundo bastan para un fondo; se detiene con la pestaña oculta o movimiento reducido. */
function Ritmo() {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    const id = window.setInterval(() => {
      if (!document.hidden && !reducido.matches) invalidate();
    }, 33);
    invalidate();
    return () => window.clearInterval(id);
  }, [invalidate]);
  return null;
}

export function RouteAmbient3D({ pathname }: { pathname: string }) {
  const [montado, setMontado] = useState(false);
  const light = useLightTheme();
  const [seccion, setSeccion] = useState("");
  const scene = escenaDe(pathname, seccion);

  useEffect(() => {
    setSeccion("");
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible instanceof IntersectionObserverEntry) setSeccion((visible.target as HTMLElement).dataset.homeScene ?? "");
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    document.querySelectorAll(".home-experience [data-home-scene]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    setMontado(true);
  }, []);

  return (
    <div className="route-ambient-3d" aria-hidden="true">
      {montado && (
        <Canvas key="fondo" resize={{ offsetSize: true }} frameloop="demand" dpr={1} camera={{ position: [0, 0, 9], fov: 50 }} gl={{ antialias: false, alpha: false, powerPreference: "low-power" }}>
          <Ritmo />
          <Paisaje scene={scene} light={light} />
          {scene === 2 ? <Silabas light={light} /> : <Petalos />}
        </Canvas>
      )}
    </div>
  );
}

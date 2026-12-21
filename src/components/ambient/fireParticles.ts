import * as THREE from "three";

const fireVertex = /* glsl */ `
attribute float aLife;
attribute float aSize;
varying float vLife;
void main() {
  vLife = aLife;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * (0.6 + (1.0 - aLife) * 1.6) * (300.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const fireFragment = /* glsl */ `
uniform float uLight;
uniform vec3 uHot;
uniform vec3 uMid;
uniform vec3 uCold;
varying float vLife;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5 || vLife <= 0.0) discard;
  float alpha = smoothstep(0.5, 0.05, d) * smoothstep(0.0, 0.25, vLife);
  vec3 color = mix(uCold, mix(uMid, uHot, smoothstep(0.65, 1.0, vLife)), smoothstep(0.0, 0.6, vLife));
  color = mix(color, uCold * (0.9 + vLife * 0.6), uLight * 0.55);
  gl_FragColor = vec4(color, alpha * mix(0.9, 0.75, uLight));
}`;

export type FirePalette = { hot: string; mid: string; cold: string };

export const flamePalette: FirePalette = { hot: "#fff2ad", mid: "#ff7a1f", cold: "#801410" };

export type FireParticles = {
  points: THREE.Points;
  emit: (position: THREE.Vector3, vx: number, vy: number, vz: number, size: number) => void;
  update: (delta: number, buoyancy?: number) => void;
  setLight: (light: boolean) => void;
  dispose: () => void;
};

export function createFireParticles(count: number, palette: FirePalette = flamePalette): FireParticles {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const life = new Float32Array(count);
  const sizes = new Float32Array(count);
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aLife", new THREE.BufferAttribute(life, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  const material = new THREE.ShaderMaterial({
    vertexShader: fireVertex,
    fragmentShader: fireFragment,
    uniforms: {
      uLight: { value: 0 },
      uHot: { value: new THREE.Color(palette.hot) },
      uMid: { value: new THREE.Color(palette.mid) },
      uCold: { value: new THREE.Color(palette.cold) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  let next = 0;
  let alive = 0;

  return {
    points,
    emit(position, vx, vy, vz, size) {
      const index = next;
      next = (next + 1) % count;
      positions.set([position.x, position.y, position.z], index * 3);
      velocities.set([vx, vy, vz], index * 3);
      life[index] = 1;
      sizes[index] = size;
      alive = count;
    },
    update(delta, buoyancy = 1.6) {
      if (alive === 0) return;
      const drag = Math.exp(-delta * 1.8);
      let living = 0;
      for (let index = 0; index < count; index += 1) {
        if (life[index]! <= 0) continue;
        living += 1;
        life[index] = Math.max(0, life[index]! - delta * (sizes[index]! > 0.4 ? 1.25 : 0.55));
        const offset = index * 3;
        velocities[offset] = velocities[offset]! * drag;
        velocities[offset + 1] = velocities[offset + 1]! * drag + delta * buoyancy;
        velocities[offset + 2] = velocities[offset + 2]! * drag;
        positions[offset] = positions[offset]! + velocities[offset]! * delta;
        positions[offset + 1] = positions[offset + 1]! + velocities[offset + 1]! * delta;
        positions[offset + 2] = positions[offset + 2]! + velocities[offset + 2]! * delta;
      }
      alive = living;
      geometry.getAttribute("position").needsUpdate = true;
      geometry.getAttribute("aLife").needsUpdate = true;
      geometry.getAttribute("aSize").needsUpdate = true;
    },
    setLight(light) {
      material.uniforms.uLight!.value = light ? 1 : 0;
      material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      material.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

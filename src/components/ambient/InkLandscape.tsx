import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type * as THREE from "three";
import { inkLandscapeFragment, inkLandscapeVertex } from "./inkLandscapeShader";
import { createScrollTracker } from "./scrollTracker";

export function InkLandscape({ scene, light }: { scene: number; light: boolean }) {
  const { size } = useThree();
  const scroll = useMemo(createScrollTracker, []);
  const material = useRef<THREE.ShaderMaterial>(null);
  const initialUniforms = useMemo(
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
    const ease = 1 - Math.exp(-delta * 5);
    scroll.update(delta, 5);
    uniforms.uTime!.value = clock.elapsedTime;
    uniforms.uScroll!.value = scroll.smoothProgress;
    uniforms.uAspect!.value = size.width / size.height;
    const changing = uniforms.uScene!.value !== scene;
    uniforms.uFade!.value += ((changing ? 0 : 1) - uniforms.uFade!.value) * ease;
    if (changing && uniforms.uFade!.value < 0.04) uniforms.uScene!.value = scene;
    uniforms.uLight!.value += ((light ? 1 : 0) - uniforms.uLight!.value) * ease;
  });
  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={inkLandscapeVertex}
        fragmentShader={inkLandscapeFragment}
        uniforms={initialUniforms}
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  );
}

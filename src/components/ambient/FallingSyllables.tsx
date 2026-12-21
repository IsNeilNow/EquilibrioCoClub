import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const syllables = ["한", "글", "말", "태", "권", "도", "품", "새", "예", "의", "인", "내"];

function createSyllableTexture(syllable: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  context.font = "900 96px 'Noto Serif KR', Batang, serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#fff";
  context.fillText(syllable, 64, 70);
  return new THREE.CanvasTexture(canvas);
}

export function FallingSyllables({ light }: { light: boolean }) {
  const group = useRef<THREE.Group>(null);
  const textures = useMemo(() => syllables.map(createSyllableTexture), []);
  useEffect(() => () => textures.forEach((texture) => texture.dispose()), [textures]);
  useFrame(({ clock }) => {
    group.current?.children.forEach((sprite, index) => {
      const time = clock.elapsedTime * 0.12 + index * 0.83;
      sprite.position.y = 4.2 - ((time * 1.1 + index * 0.7) % 8.4);
      sprite.position.x = (index % 2 ? 1 : -1) * (4.6 + ((index * 37) % 10) * 0.2) + Math.sin(time * 2) * 0.25;
    });
  });
  return (
    <group ref={group}>
      {textures.map((texture, index) => (
        <sprite key={syllables[index]} scale={0.6 + (index % 3) * 0.28}>
          <spriteMaterial map={texture} color={light ? "#6b5c4c" : "#c9b79c"} transparent opacity={0.2} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

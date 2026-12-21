import { useEffect, useMemo } from "react";
import { bannerTexture, woodTexture } from "../arcadeTextures";
import type { GameId } from "../arcadeModel";

const banners: Record<GameId, [string, string]> = {
  cobra: ["용기", "#8e231d"],
  flower: ["평화", "#7d2a4a"],
  balance: ["균형", "#1d3f73"],
};

export function DojangRoom({ game }: { game: GameId }) {
  const floor = useMemo(() => {
    const texture = woodTexture("#3a2a1d");
    texture.wrapS = texture.wrapT = 1000;
    texture.repeat.set(6, 5);
    return texture;
  }, []);
  const [glyph, color] = banners[game];
  const banner = useMemo(() => bannerTexture(glyph, color), [glyph, color]);
  const seal = useMemo(() => bannerTexture("道", "#2b2219"), []);
  useEffect(() => () => [floor, banner, seal].forEach((texture) => texture.dispose()), [floor, banner, seal]);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.04}>
        <planeGeometry args={[46, 34]} />
        <meshStandardMaterial map={floor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 4, -9.5]}>
        <planeGeometry args={[46, 9]} />
        <meshStandardMaterial color="#201a14" roughness={1} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 6.2, 3.1, -9.4]}>
          <mesh>
            <planeGeometry args={[1.5, 3]} />
            <meshStandardMaterial map={side < 0 ? banner : seal} roughness={0.9} />
          </mesh>
          <mesh position-y={1.6}>
            <cylinderGeometry args={[0.06, 0.06, 1.9, 8]} />
            <meshStandardMaterial color="#8a6a44" />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 11.5, 1.2, -3]}>
          <boxGeometry args={[0.4, 2.4, 14]} />
          <meshStandardMaterial color="#241c15" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

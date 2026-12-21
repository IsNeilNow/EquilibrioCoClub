import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { useLightTheme } from "@/hooks/useLightTheme";
import { ambientScene, ambientSceneFor, type AmbientScene } from "./ambientScenes";
import { CraneFlock } from "./creatures/CraneFlock";
import { FireDragon } from "./creatures/FireDragon";
import { KoiPair } from "./creatures/KoiPair";
import { Phoenix } from "./creatures/Phoenix";
import { TaegeukgiEmblem } from "./creatures/TaegeukgiEmblem";
import { FallingPetals } from "./FallingPetals";
import { FallingSyllables } from "./FallingSyllables";
import { FrameRhythm } from "./FrameRhythm";
import { InkLandscape } from "./InkLandscape";

/** Elemento destacado de cada pantalla. */
function FeaturedCreature({ scene, light }: { scene: AmbientScene; light: boolean }) {
  switch (scene) {
    case ambientScene.foundation:
      return <Phoenix light={light} />;
    case ambientScene.vocabulary:
      return <KoiPair light={light} />;
    case ambientScene.poomsae:
      return <TaegeukgiEmblem light={light} />;
    case ambientScene.achievements:
      return <CraneFlock light={light} />;
    default:
      return <FireDragon light={light} scene={scene} />;
  }
}

function useHomeSection(pathname: string) {
  const [section, setSection] = useState("");
  useEffect(() => {
    setSection("");
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setSection((visible.target as HTMLElement).dataset.homeScene ?? "");
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    document.querySelectorAll(".home-experience [data-home-scene]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname]);
  return section;
}

export function RouteAmbient3D({ pathname }: { pathname: string }) {
  const light = useLightTheme();
  const scene = ambientSceneFor(pathname, useHomeSection(pathname));

  return (
    <Canvas
      resize={{ offsetSize: true }}
      frameloop="demand"
      dpr={1}
      camera={{ position: [0, 0, 9], fov: 50 }}
      gl={{ antialias: false, alpha: false, powerPreference: "low-power" }}
    >
      <FrameRhythm />
      <InkLandscape scene={scene} light={light} />
      {scene === ambientScene.vocabulary ? <FallingSyllables light={light} /> : <FallingPetals />}
      <FeaturedCreature key={scene} scene={scene} light={light} />
    </Canvas>
  );
}

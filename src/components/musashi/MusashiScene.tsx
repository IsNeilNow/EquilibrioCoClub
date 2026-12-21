import { Canvas } from "@react-three/fiber";
import type { MusashiMotif } from "@/data/musashiVisions";
import { BlossomScene } from "./scenes/BlossomScene";
import { BowlScene } from "./scenes/BowlScene";
import { CandleScene } from "./scenes/CandleScene";
import { EnsoScene } from "./scenes/EnsoScene";
import { PathScene } from "./scenes/PathScene";
import { ShrineScene } from "./scenes/ShrineScene";
import { SwordScene } from "./scenes/SwordScene";
import { WaterScene } from "./scenes/WaterScene";
import { sceneToneFor, type SceneTone } from "./sceneTone";

const groundedMotifs: MusashiMotif[] = ["sword", "twoSwords", "oar", "shrine"];

function MotifScene({ motif, tone, light }: { motif: MusashiMotif; tone: SceneTone; light: boolean }) {
  switch (motif) {
    case "water":
      return <WaterScene tone={tone} />;
    case "moon":
      return <WaterScene tone={tone} moon />;
    case "blossom":
      return <BlossomScene tone={tone} />;
    case "enso":
      return <EnsoScene tone={tone} light={light} />;
    case "flame":
      return <CandleScene tone={tone} />;
    case "sword":
      return <SwordScene tone={tone} />;
    case "twoSwords":
      return <SwordScene tone={tone} twoSwords />;
    case "oar":
      return <SwordScene tone={tone} woodenBlade />;
    case "path":
      return <PathScene tone={tone} />;
    case "mountain":
      return <PathScene tone={tone} vast />;
    case "bowl":
      return <BowlScene tone={tone} />;
    case "shrine":
      return <ShrineScene tone={tone} />;
  }
}

export function MusashiScene({ motif, light }: { motif: MusashiMotif; light: boolean }) {
  const tone = sceneToneFor(light);
  return (
    <Canvas
      resize={{ offsetSize: true }}
      dpr={[1, 1.75]}
      camera={{ position: [0, 1.6, 3.9], fov: 38 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ camera }) => camera.lookAt(0, 0.9, 0)}
    >
      <ambientLight intensity={1.4} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <MotifScene motif={motif} tone={tone} light={light} />
      {groundedMotifs.includes(motif) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.4, 40]} />
          <meshToonMaterial color={tone.paper} />
        </mesh>
      )}
    </Canvas>
  );
}

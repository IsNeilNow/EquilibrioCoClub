export const ambientScene = {
  home: 0,
  foundation: 1,
  vocabulary: 2,
  poomsae: 3,
  achievements: 4,
} as const;

export type AmbientScene = (typeof ambientScene)[keyof typeof ambientScene];

export function ambientSceneFor(pathname: string): AmbientScene {
  if (pathname.includes("/fundacion")) return ambientScene.foundation;
  if (pathname.includes("/vocabulario")) return ambientScene.vocabulary;
  if (pathname.includes("/poomsae")) return ambientScene.poomsae;
  if (pathname.includes("/logros")) return ambientScene.achievements;
  return ambientScene.home;
}

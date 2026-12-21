import { turnY, type FigurePose, type V3 } from "./solver";

export type Side = "L" | "R";
export type StanceId =
  | "charyeot"
  | "naranhi"
  | "ap"
  | "apkubi"
  | "dwitkubi"
  | "beom"
  | "juchum"
  | "moa"
  | "koa"
  | "hakdari"
  | "lado"
  | "sanmak"
  | "guardia";

type FootSpec = { x: number; z: number; y?: number; yaw: number };
type Stance = {
  height: number;
  shift: number;
  twist: number;
  front: FootSpec;
  back: FootSpec;
};

/** x positivo = hacia el lado del pie delantero. */
export const stances: Record<StanceId, Stance> = {
  charyeot: { height: 0.95, shift: 0, twist: 0, front: { x: 0.06, z: 0, yaw: 14 }, back: { x: 0.06, z: 0, yaw: 14 } },
  moa: { height: 0.95, shift: 0, twist: 0, front: { x: 0.055, z: 0, yaw: 0 }, back: { x: 0.055, z: 0, yaw: 0 } },
  naranhi: { height: 0.94, shift: 0, twist: 0, front: { x: 0.16, z: 0, yaw: 4 }, back: { x: 0.16, z: 0, yaw: 4 } },
  ap: { height: 0.92, shift: 0, twist: 0, front: { x: 0.07, z: 0.21, yaw: 4 }, back: { x: 0.08, z: -0.21, yaw: 24 } },
  apkubi: { height: 0.76, shift: 0.08, twist: 0, front: { x: 0.12, z: 0.42, yaw: 0 }, back: { x: 0.13, z: -0.46, yaw: 30 } },
  dwitkubi: { height: 0.79, shift: -0.09, twist: -42, front: { x: 0.01, z: 0.36, yaw: 0 }, back: { x: 0.03, z: -0.2, yaw: 88 } },
  beom: { height: 0.79, shift: -0.06, twist: -10, front: { x: 0.04, z: 0.2, y: 0.05, yaw: 0 }, back: { x: 0.06, z: -0.1, yaw: 28 } },
  juchum: { height: 0.72, shift: 0, twist: 0, front: { x: 0.36, z: 0, yaw: 8 }, back: { x: 0.36, z: 0, yaw: 8 } },
  koa: { height: 0.8, shift: 0.02, twist: 0, front: { x: 0.05, z: 0.1, yaw: 12 }, back: { x: -0.16, z: -0.1, y: 0.05, yaw: 8 } },
  hakdari: { height: 0.86, shift: 0, twist: 0, front: { x: -0.02, z: 0.1, y: 0.42, yaw: 10 }, back: { x: 0.03, z: 0, yaw: 4 } },
  lado: { height: 0.94, shift: 0, twist: 0, front: { x: 0.15, z: 0, yaw: 82 }, back: { x: 0.15, z: 0, yaw: 0 } },
  sanmak: { height: 0.76, shift: 0, twist: 0, front: { x: 0.52, z: 0, yaw: 20 }, back: { x: 0.34, z: 0, yaw: 60 } },
  guardia: { height: 0.86, shift: 0, twist: -50, front: { x: 0.05, z: 0.26, yaw: 18 }, back: { x: 0.06, z: -0.24, yaw: 52 } },
};

type HandSpec = { at: V3; elbow?: V3; open?: boolean };
type ArmSpec = { main: HandSpec; other: HandSpec; twist?: number; look?: number; lean?: [number, number] };

const down: V3 = [0.35, -1, -0.35];
const backOffset: V3 = [0.25, -0.35, -1];
const out: V3 = [1, -0.25, 0.1];
const hip: HandSpec = { at: [0.2, -0.33, 0.04], elbow: backOffset };
const elbowOffset: HandSpec = { at: [0.0, 0.0, 0.14], elbow: [0.5, 0.1, 1] };

/** x positivo = hacia el lado de la mano que ejecuta cada gesto. */
export const armPoses = {
  costados: { main: { at: [0.21, -0.49, 0.03] }, other: { at: [0.21, -0.49, 0.03] } },
  junbi: { main: { at: [0.06, -0.4, 0.25], elbow: out }, other: { at: [0.06, -0.4, 0.25], elbow: out } },
  guardia: { main: { at: [0.08, -0.04, 0.33] }, other: { at: [0.07, -0.16, 0.26] } },
  cintura: { main: hip, other: hip },
  espalda: { main: { at: [0.03, -0.33, -0.19], elbow: out, open: true }, other: { at: [0.03, -0.36, -0.2], elbow: out, open: true } },
  cruz: { main: { at: [0.62, -0.04, 0.02], elbow: backOffset, open: true }, other: { at: [0.62, -0.04, 0.02], elbow: backOffset, open: true } },
  alto: { main: { at: [0.06, 0.1, 0.48], open: true }, other: hip },
  carga: { main: { at: [-0.16, 0.02, 0.18] }, other: { at: [0.04, -0.28, 0.4] } },
  gracias: { main: { at: [-0.02, -0.2, 0.16], elbow: out, open: true }, other: { at: [0.02, -0.4, 0.17], elbow: out, open: true } },
  cinturon: { main: { at: [0.05, -0.38, 0.17], elbow: out }, other: { at: [0.05, -0.38, 0.17], elbow: out } },
  arae: { main: { at: [0.19, -0.46, 0.23], elbow: out }, other: hip },
  araeSonnal: { main: { at: [0.2, -0.4, 0.3], elbow: out, open: true }, other: { at: [0.0, -0.24, 0.2], open: true } },
  araeGoduro: { main: { at: [0.19, -0.44, 0.26], elbow: out }, other: { at: [0.0, -0.3, 0.2] } },
  araeHecho: { main: { at: [0.27, -0.44, 0.17], elbow: out }, other: { at: [0.27, -0.44, 0.17], elbow: out } },
  araeOtgoreo: { main: { at: [-0.02, -0.36, 0.36], elbow: out }, other: { at: [-0.02, -0.33, 0.33], elbow: out }, lean: [8, 0] },
  an: { main: { at: [0.02, 0.0, 0.31] }, other: hip, twist: -12 },
  bakkat: { main: { at: [0.27, 0.0, 0.29] }, other: hip },
  bakkatGoduro: { main: { at: [0.25, 0.0, 0.31] }, other: { at: [0.02, -0.16, 0.22] } },
  hecho: { main: { at: [0.23, 0.0, 0.3] }, other: { at: [0.23, 0.0, 0.3] } },
  eolgul: { main: { at: [-0.04, 0.3, 0.21], elbow: [1, 0.1, 0.35] }, other: hip },
  eolgulBakkat: { main: { at: [0.21, 0.2, 0.29] }, other: hip },
  bituro: { main: { at: [0.02, 0.17, 0.36], open: true }, other: hip, twist: -38 },
  sonnal: { main: { at: [0.17, 0.0, 0.37], open: true }, other: { at: [-0.02, -0.22, 0.2], open: true } },
  hansonnal: { main: { at: [0.21, 0.01, 0.34], open: true }, other: hip },
  hansonnalYeop: { main: { at: [0.47, 0.0, 0.12], open: true }, other: hip, look: 80 },
  batangson: { main: { at: [0.0, -0.1, 0.36], open: true }, other: hip, twist: -14 },
  batangsonGoduro: { main: { at: [0.0, -0.08, 0.36], open: true }, other: { at: [-0.06, -0.24, 0.24] }, twist: -14 },
  gawi: { main: { at: [0.19, -0.45, 0.24], elbow: out }, other: { at: [0.22, 0.0, 0.3] } },
  sanmak: { main: { at: [0.42, -0.38, 0.05], elbow: out }, other: { at: [0.36, 0.2, 0.08], elbow: out }, look: 78 },
  jebipoom: { main: { at: [0.02, 0.07, 0.48], open: true }, other: { at: [-0.04, 0.3, 0.2], elbow: [1, 0.1, 0.35], open: true }, twist: -28 },
  jireugi: { main: { at: [0.0, -0.14, 0.52] }, other: hip, twist: -16 },
  jireugiEolgul: { main: { at: [0.0, 0.13, 0.51] }, other: hip, twist: -16 },
  jireugiYeop: { main: { at: [0.62, -0.06, 0.02] }, other: hip, look: 80 },
  jireugiDu: { main: { at: [0.07, -0.2, 0.42] }, other: { at: [0.07, -0.2, 0.42] }, lean: [6, 0] },
  teok: { main: { at: [0.0, 0.12, 0.33] }, other: { at: [-0.1, -0.04, 0.15], elbow: out }, twist: -20 },
  punta: { main: { at: [0.0, -0.13, 0.52], open: true }, other: { at: [-0.06, -0.24, 0.24], elbow: out, open: true }, twist: -18 },
  sonnalAn: { main: { at: [0.0, 0.07, 0.47], open: true }, other: hip, twist: -20 },
  martillo: { main: { at: [0.52, 0.02, 0.08], elbow: [0, -1, -0.2] }, other: hip, look: 80 },
  reves: { main: { at: [0.0, 0.12, 0.38] }, other: hip, twist: -14 },
  revesGoduro: { main: { at: [0.0, 0.12, 0.38] }, other: { at: [-0.06, -0.14, 0.22], elbow: out }, twist: -14 },
  revesBakkat: { main: { at: [0.18, 0.12, 0.44] }, other: hip },
  codo: { main: elbowOffset, other: { at: [-0.02, -0.02, 0.2], elbow: out, open: true }, twist: -48 },
  codoPyojeok: { main: elbowOffset, other: { at: [0.0, 0.0, 0.3], elbow: out, open: true }, twist: -34 },
  jalar: { main: { at: [0.13, -0.32, 0.3] }, other: { at: [0.13, -0.32, 0.3] } },
  boJumeok: { main: { at: [0.0, 0.0, 0.34], elbow: out }, other: { at: [-0.01, 0.0, 0.37], elbow: out, open: true } },
  blanco: { main: { at: [0.12, -0.28, 0.12], elbow: backOffset }, other: { at: [0.02, 0.02, 0.5], open: true } },
} satisfies Record<string, ArmSpec>;

export type ArmId = keyof typeof armPoses;

export type KickId =
  | "rodilla"
  | "ap"
  | "dollyo"
  | "yeop"
  | "dwit"
  | "naeryeoAlto"
  | "naeryeo"
  | "huryeoFuera"
  | "huryeo"
  | "salto"
  | "saltoCarga"
  | "mireo"
  | "pyojeok"
  | "mureup"
  | "cargaLado"
  | "cargaAtras";

type Kick = {
  height: number;
  foot: V3;
  toe: V3;
  knee: V3;
  twist: number;
  lean: [number, number];
  support: number;
  tucked?: V3;
};

/** x positivo = hacia el lado de la pierna que patea. */
export const kicks: Record<KickId, Kick> = {
  rodilla: { height: 0.93, foot: [0.06, 0.55, 0.16], toe: [0, -0.5, 1], knee: [0.05, 0.6, 1], twist: -6, lean: [-5, 0], support: 25 },
  ap: { height: 0.94, foot: [0.0, 1.3, 1.0], toe: [0, 0.9, 0.6], knee: [0, 1, 0.3], twist: -12, lean: [-14, 0], support: 35 },
  mireo: { height: 0.93, foot: [0.0, 0.98, 1.0], toe: [0, 1, 0.15], knee: [0, 1, 0.3], twist: -10, lean: [-18, 0], support: 35 },
  cargaLado: { height: 0.93, foot: [0.22, 0.72, 0.04], toe: [0.2, -0.4, 0.8], knee: [0.8, 0.5, 0.8], twist: -55, lean: [-12, -16], support: 95 },
  dollyo: { height: 0.94, foot: [0.0, 1.5, 0.95], toe: [-0.55, 0.15, 0.85], knee: [0.8, 0.5, 0.2], twist: -82, lean: [-32, -4], support: 140 },
  yeop: { height: 0.94, foot: [0.0, 1.36, 1.0], toe: [-1, -0.15, 0.2], knee: [0.5, 1, 0], twist: -92, lean: [-34, 0], support: 155 },
  cargaAtras: { height: 0.9, foot: [0.04, 0.55, 0.1], toe: [0, -0.8, -0.6], knee: [0, -0.2, -1], twist: -165, lean: [-18, 0], support: 170 },
  dwit: { height: 0.92, foot: [0.0, 1.12, 1.05], toe: [0, -1, 0.1], knee: [0, -1, -0.2], twist: -176, lean: [-48, 0], support: 178 },
  naeryeoAlto: { height: 0.95, foot: [0.02, 1.8, 0.55], toe: [0, 0.8, -0.5], knee: [0, 0.2, 1], twist: -12, lean: [-12, 0], support: 35 },
  naeryeo: { height: 0.93, foot: [0.0, 1.02, 1.0], toe: [0, 0.95, 0.4], knee: [0, 1, 0.2], twist: -12, lean: [-8, 0], support: 35 },
  huryeoFuera: { height: 0.94, foot: [-0.34, 1.28, 0.7], toe: [-0.9, 0.1, 0.4], knee: [0.6, 1, 0], twist: -92, lean: [-34, 0], support: 150 },
  huryeo: { height: 0.94, foot: [0.3, 1.34, 0.6], toe: [-0.4, 0.1, 1], knee: [-0.3, 0.6, 1], twist: -100, lean: [-34, 0], support: 165 },
  saltoCarga: { height: 1.05, foot: [0.07, 0.35, -0.16], toe: [0, -0.6, 0.8], knee: [0, 0, 1], twist: -8, lean: [4, 0], support: 0, tucked: [0.07, 0.72, 0.16] },
  salto: { height: 1.42, foot: [0.0, 1.78, 1.0], toe: [0, 0.8, 0.7], knee: [0, 1, 0.3], twist: -12, lean: [-12, 0], support: 0, tucked: [0.1, 0.9, -0.06] },
  pyojeok: { height: 0.94, foot: [-0.04, 1.24, 0.7], toe: [-0.3, 1, 0.1], knee: [0.8, 0.8, 0.3], twist: -40, lean: [-18, 0], support: 70 },
  mureup: { height: 0.94, foot: [0.06, 0.62, 0.2], toe: [0, -0.7, 0.9], knee: [0, 0.9, 1], twist: -8, lean: [2, 0], support: 20 },
};

const flip = (v: V3, sign: number): V3 => [v[0] * sign, v[1], v[2]];
const signOf = (side: Side) => (side === "L" ? 1 : -1);

export type PoseInput = {
  stance?: StanceId;
  front?: Side;
  arms: ArmId;
  side?: Side;
  kick?: KickId;
  facing?: number;
  at?: [number, number];
  lean?: [number, number];
  look?: number;
};

/** Desplazamiento local de un pie respecto al centro del cuerpo. */
export function footOffset(input: PoseInput, foot: Side): V3 {
  if (input.kick) {
    const spec = kicks[input.kick];
    if (foot === input.side) return flip(spec.foot, signOf(foot));
    if (spec.tucked) return flip(spec.tucked, signOf(foot));
    return [0.05 * signOf(foot), 0, 0];
  }
  const stance = stances[input.stance ?? "naranhi"];
  const spec = foot === (input.front ?? "L") ? stance.front : stance.back;
  return [spec.x * signOf(foot), spec.y ?? 0, spec.z - stance.shift];
}

export function buildPose(input: PoseInput): FigurePose {
  const facing = input.facing ?? 0;
  const at = input.at ?? [0, 0];
  const side = input.side ?? "R";
  const arm: ArmSpec = armPoses[input.arms];
  const armSign = signOf(side);
  const stance = stances[input.stance ?? "naranhi"];
  const front = input.front ?? "L";
  const kick = input.kick ? kicks[input.kick] : undefined;
  const local = (v: V3) => turnY(v, facing);
  const world = (v: V3): V3 => {
    const turned = local(v);
    return [turned[0] + at[0], turned[1], turned[2] + at[1]];
  };
  const hand = (which: Side) => {
    const spec = which === side ? arm.main : arm.other;
    return {
      at: flip(spec.at, signOf(which)),
      elbow: flip(spec.elbow ?? down, signOf(which)),
      open: spec.open ? 1 : 0,
    };
  };
  const leg = (which: Side) => {
    const sign = signOf(which);
    if (kick && which === side)
      return { toe: local(flip(kick.toe, sign)), knee: local(flip(kick.knee, sign)) };
    const yaw = kick
      ? kick.support
      : (which === front ? stance.front : stance.back).yaw;
    const toe = local(turnY([0, 0, 1], yaw * sign));
    if (kick?.tucked)
      return { toe: local([0, -0.6, 0.8]), knee: local([0.1 * sign, 0.5, 1]) };
    const outward = input.stance === "hakdari" && which === front ? 1.2 : 0.12;
    return { toe, knee: local([outward * sign, 0.1, 1]).map((v, i) => v + toe[i]! * 1.4) as V3 };
  };
  const left = hand("L");
  const right = hand("R");
  const legL = leg("L");
  const legR = leg("R");
  const twist = kick
    ? kick.twist * armSign
    : stance.twist * signOf(front) + (arm.twist ?? 0) * armSign * (stance.twist ? 0.4 : 1);
  const lean = input.lean ?? (kick
    ? [kick.lean[0], kick.lean[1] * armSign]
    : (arm.lean ?? [0, 0]));
  return {
    center: [at[0], kick?.height ?? stance.height, at[1]],
    facing,
    twist,
    lean: [lean[0]!, lean[1]!],
    look: input.look ?? (arm.look ?? 0) * armSign,
    handL: left.at,
    handR: right.at,
    elbowL: left.elbow,
    elbowR: right.elbow,
    open: [left.open, right.open],
    footL: world(footOffset(input, "L")),
    footR: world(footOffset(input, "R")),
    toeL: legL.toe,
    toeR: legR.toe,
    kneeL: legL.knee,
    kneeR: legR.knee,
  };
}

/** Fase previa de una patada: rodilla arriba antes de extender. */
export const chamber: Partial<Record<KickId, KickId>> = {
  ap: "rodilla",
  mireo: "rodilla",
  naeryeo: "naeryeoAlto",
  pyojeok: "rodilla",
  dollyo: "cargaLado",
  yeop: "cargaLado",
  huryeo: "huryeoFuera",
  huryeoFuera: "cargaLado",
  dwit: "cargaAtras",
  salto: "saltoCarga",
};

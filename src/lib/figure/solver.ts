export type V3 = [number, number, number];

/** Postura: pies en coordenadas del mundo; manos relativas al centro de los hombros y al frente del cuerpo. */
export type FigurePose = {
  center: V3;
  facing: number;
  twist: number;
  lean: [number, number];
  look: number;
  handL: V3;
  handR: V3;
  elbowL: V3;
  elbowR: V3;
  open: [number, number];
  footL: V3;
  footR: V3;
  toeL: V3;
  toeR: V3;
  kneeL: V3;
  kneeR: V3;
};

export type Joints = {
  pelvis: V3;
  chest: V3;
  neck: V3;
  head: V3;
  up: V3;
  forward: V3;
  left: V3;
  headForward: V3;
  shoulderL: V3;
  shoulderR: V3;
  elbowL: V3;
  elbowR: V3;
  wristL: V3;
  wristR: V3;
  hipL: V3;
  hipR: V3;
  kneeL: V3;
  kneeR: V3;
  ankleL: V3;
  ankleR: V3;
};

export const body = {
  thigh: 0.44,
  shin: 0.44,
  upperArm: 0.27,
  forearm: 0.25,
  ankle: 0.07,
  hip: 0.085,
  shoulder: 0.175,
  spine: 0.44,
};

const rad = Math.PI / 180;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const norm = (a: V3): V3 => {
  const length = Math.hypot(a[0], a[1], a[2]);
  return length < 1e-6 ? [0, 1, 0] : mul(a, 1 / length);
};
export const turnY = (v: V3, degrees: number): V3 => {
  const s = Math.sin(degrees * rad);
  const c = Math.cos(degrees * rad);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
};

function bend(
  from: V3,
  target: V3,
  pole: V3,
  first: number,
  second: number,
): [V3, V3] {
  const delta = sub(target, from);
  const direction = norm(delta);
  const reach = Math.min(
    Math.max(Math.hypot(...delta), Math.abs(first - second) + 0.05),
    (first + second) * 0.998,
  );
  const along = (first * first - second * second + reach * reach) / (2 * reach);
  const height = Math.sqrt(Math.max(0, first * first - along * along));
  let side = sub(pole, mul(direction, dot(pole, direction)));
  if (Math.hypot(...side) < 1e-4) side = cross(direction, [1, 0, 0]);
  return [
    add(from, add(mul(direction, along), mul(norm(side), height))),
    add(from, mul(direction, reach)),
  ];
}

export function solve(pose: FigurePose): Joints {
  const { facing } = pose;
  const front = turnY([0, 0, 1], facing);
  const side = turnY([1, 0, 0], facing);
  const pitch = Math.sin(pose.lean[0] * rad);
  const roll = Math.sin(pose.lean[1] * rad);
  const rise = Math.sqrt(Math.max(0.02, 1 - pitch * pitch - roll * roll));
  const up = norm(add(add(mul(front, pitch), mul(side, roll)), [0, rise, 0]));
  const baseForward = norm(sub(front, mul(up, dot(front, up))));
  const baseLeft = cross(up, baseForward);
  const spin = (degrees: number): V3 =>
    add(
      mul(baseForward, Math.cos(degrees * rad)),
      mul(baseLeft, Math.sin(degrees * rad)),
    );
  const forward = spin(pose.twist);
  const left = cross(up, forward);
  const hipForward = turnY([0, 0, 1], facing + pose.twist * 0.8);
  const hipLeft = cross([0, 1, 0], hipForward);

  let height = pose.center[1];
  const legLimit = (body.thigh + body.shin) * 0.995;
  for (const [foot, sign] of [
    [pose.footL, 1],
    [pose.footR, -1],
  ] as const) {
    if (foot[1] > 0.12) continue;
    const dx = foot[0] - (pose.center[0] + hipLeft[0] * body.hip * sign);
    const dz = foot[2] - (pose.center[2] + hipLeft[2] * body.hip * sign);
    const flat = Math.min(dx * dx + dz * dz, legLimit * legLimit * 0.8);
    height = Math.min(
      height,
      foot[1] + body.ankle + Math.sqrt(legLimit * legLimit - flat),
    );
  }
  const pelvis: V3 = [pose.center[0], height, pose.center[2]];
  const chest = add(pelvis, mul(up, body.spine));
  const neck = add(chest, mul(up, 0.08));
  const head = add(chest, mul(norm(add(up, [0, 0.6, 0])), 0.225));
  const shoulderL = add(chest, mul(left, body.shoulder));
  const shoulderR = add(chest, mul(left, -body.shoulder));
  const hipL = add(pelvis, mul(hipLeft, body.hip));
  const hipR = add(pelvis, mul(hipLeft, -body.hip));
  const place = (v: V3) => turnY(v, facing);
  const [elbowL, wristL] = bend(
    shoulderL,
    add(chest, place(pose.handL)),
    place(pose.elbowL),
    body.upperArm,
    body.forearm,
  );
  const [elbowR, wristR] = bend(
    shoulderR,
    add(chest, place(pose.handR)),
    place(pose.elbowR),
    body.upperArm,
    body.forearm,
  );
  const lift: V3 = [0, body.ankle, 0];
  const [kneeL, ankleL] = bend(
    hipL,
    add(pose.footL, lift),
    pose.kneeL,
    body.thigh,
    body.shin,
  );
  const [kneeR, ankleR] = bend(
    hipR,
    add(pose.footR, lift),
    pose.kneeR,
    body.thigh,
    body.shin,
  );
  return {
    pelvis,
    chest,
    neck,
    head,
    up,
    forward,
    left,
    headForward: turnY([0, 0, 1], facing + pose.look),
    shoulderL,
    shoulderR,
    elbowL,
    elbowR,
    wristL,
    wristR,
    hipL,
    hipR,
    kneeL,
    kneeR,
    ankleL,
    ankleR,
  };
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixList = <T extends number[]>(a: T, b: T, k: number) =>
  a.map((value, index) => mix(value, b[index]!, k)) as T;

export function blend(a: FigurePose, b: FigurePose, k: number): FigurePose {
  const step = (from: V3, to: V3): V3 => {
    const result = mixList(from, to, k);
    const travel = Math.hypot(to[0] - from[0], to[2] - from[2]);
    if (travel > 0.08 && from[1] < 0.12 && to[1] < 0.12)
      result[1] += Math.sin(Math.PI * Math.min(1, Math.max(0, k))) * 0.07;
    return result;
  };
  return {
    center: mixList(a.center, b.center, k),
    facing: mix(a.facing, b.facing, k),
    twist: mix(a.twist, b.twist, k),
    lean: mixList(a.lean, b.lean, k),
    look: mix(a.look, b.look, k),
    handL: mixList(a.handL, b.handL, k),
    handR: mixList(a.handR, b.handR, k),
    elbowL: mixList(a.elbowL, b.elbowL, k),
    elbowR: mixList(a.elbowR, b.elbowR, k),
    open: mixList(a.open, b.open, k),
    footL: step(a.footL, b.footL),
    footR: step(a.footR, b.footR),
    toeL: mixList(a.toeL, b.toeL, k),
    toeR: mixList(a.toeR, b.toeR, k),
    kneeL: mixList(a.kneeL, b.kneeL, k),
    kneeR: mixList(a.kneeR, b.kneeR, k),
  };
}

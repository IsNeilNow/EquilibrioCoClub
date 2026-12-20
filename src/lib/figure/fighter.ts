import * as THREE from "three";
import { solve, type FigurePose, type V3 } from "./solver";

const PALETTE = {
  dobok: "#f4efe3",
  ink: "#15130f",
  skin: "#d9a07c",
  hair: "#2a1f1b",
  glasses: "#7c2a24",
  lips: "#a9564a",
};

function toonRamp() {
  const ramp = new THREE.DataTexture(
    new Uint8Array([120, 190, 255]),
    3,
    1,
    THREE.RedFormat,
  );
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  return ramp;
}

/** Contorno de tinta: la misma malla, inflada por sus normales y vista por dentro. */
export function inkOutline(width: number, color: THREE.ColorRepresentation = PALETTE.ink) {
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `vec3 transformed = position + normalize(normal) * ${width.toFixed(4)};`,
    );
  };
  material.customProgramCacheKey = () => `ink-${width}`;
  return material;
}

/** Halo del tema oscuro: se dibuja detrás de toda la figura y solo asoma en la silueta. */
export function haloOutline(width: number, color: THREE.ColorRepresentation = "#e3c995", empuje = 0.7) {
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <begin_vertex>", `vec3 transformed = position + normalize(normal) * ${width.toFixed(4)};`)
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        gl_Position = projectionMatrix * vec4(mvPosition.xyz + normalize(mvPosition.xyz) * ${empuje.toFixed(2)} * (1.0 + ${empuje.toFixed(2)} / length(mvPosition.xyz)), 1.0);`,
      );
  };
  material.customProgramCacheKey = () => `halo-${width}-${empuje}`;
  return material;
}

export type Fighter = {
  group: THREE.Group;
  update: (pose: FigurePose, time: number) => ReturnType<typeof solve>;
  dispose: () => void;
};

const lathe = (points: [number, number][], segments = 18) =>
  new THREE.LatheGeometry(
    points.map(([radius, y]) => new THREE.Vector2(radius, y)),
    segments,
  );

export function createFighter(beltColor: string = PALETTE.ink, { oscuro = false, dan = 0 } = {}): Fighter {
  const group = new THREE.Group();
  const ramp = toonRamp();
  const outline = inkOutline(0.009);
  const thinOutline = inkOutline(0.005);
  const halo = oscuro ? haloOutline(0.016) : null;
  const toon = (color: string) =>
    new THREE.MeshToonMaterial({ color, gradientMap: ramp, side: THREE.DoubleSide });
  const dobok = toon(PALETTE.dobok);
  const ink = toon(PALETTE.ink);
  const belt = toon(beltColor);
  const skin = toon(PALETTE.skin);
  const hair = toon(PALETTE.hair);
  const glasses = new THREE.MeshBasicMaterial({ color: PALETTE.glasses });
  const lips = new THREE.MeshBasicMaterial({ color: PALETTE.lips });

  const part = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    line: THREE.Material | null = outline,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    if (line) mesh.add(new THREE.Mesh(geometry, line));
    if (line && halo) mesh.add(new THREE.Mesh(geometry, halo));
    parent.add(mesh);
    return mesh;
  };
  const bone = () => {
    const holder = new THREE.Group();
    group.add(holder);
    return holder;
  };

  const limbs = {
    upperL: bone(), upperR: bone(), foreL: bone(), foreR: bone(),
    thighL: bone(), thighR: bone(), shinL: bone(), shinR: bone(),
    handL: bone(), handR: bone(), footL: bone(), footR: bone(),
  };
  const upperArm = lathe([[0.001, 0.055], [0.05, 0.035], [0.064, 0], [0.06, -0.14], [0.058, -0.27], [0.04, -0.31], [0.001, -0.325]]);
  const forearm = lathe([[0.056, 0.02], [0.06, -0.06], [0.07, -0.15], [0.077, -0.185]]);
  const wrist = lathe([[0.034, -0.1], [0.028, -0.24], [0.001, -0.25]], 10);
  const thigh = lathe([[0.001, 0.09], [0.07, 0.07], [0.1, 0], [0.092, -0.2], [0.083, -0.42], [0.06, -0.49], [0.001, -0.515]]);
  const shin = lathe([[0.08, 0.02], [0.084, -0.12], [0.095, -0.3], [0.1, -0.345]]);
  const ankle = lathe([[0.05, -0.2], [0.036, -0.34], [0.038, -0.45], [0.001, -0.47]], 10);
  const fist = new THREE.SphereGeometry(0.046, 14, 10).scale(0.9, 1, 1.08).translate(0, 0, 0.02);
  const thumb = new THREE.SphereGeometry(0.018, 8, 6).scale(1, 0.8, 1.6).translate(0.03, 0.018, 0.03);
  const palm = new THREE.SphereGeometry(0.05, 14, 10).scale(0.36, 0.86, 1).translate(0, 0, 0.03);
  const fingers = new THREE.SphereGeometry(0.05, 12, 8).scale(0.26, 0.68, 1.3).translate(0, 0.002, 0.095);
  const foot = new THREE.SphereGeometry(0.05, 16, 12).scale(0.86, 0.66, 2.2).translate(0, -0.036, 0.055);
  const heel = new THREE.SphereGeometry(0.042, 12, 8).scale(0.9, 1, 1).translate(0, -0.026, -0.028);
  const hands: { closed: THREE.Object3D; open: THREE.Object3D }[] = [];

  for (const side of ["L", "R"] as const) {
    const sign = side === "L" ? 1 : -1;
    part(limbs[`upper${side}`], upperArm, dobok);
    part(limbs[`fore${side}`], forearm, dobok);
    part(limbs[`fore${side}`], wrist, skin, thinOutline);
    part(limbs[`thigh${side}`], thigh, dobok);
    part(limbs[`shin${side}`], shin, dobok);
    part(limbs[`shin${side}`], ankle, skin, thinOutline);
    const closed = new THREE.Group();
    part(closed, fist, skin, thinOutline);
    part(closed, thumb, skin, thinOutline).scale.x = -sign;
    const open = new THREE.Group();
    part(open, palm, skin, thinOutline);
    part(open, fingers, skin, thinOutline);
    limbs[`hand${side}`].add(closed, open);
    hands.push({ closed, open });
    part(limbs[`foot${side}`], foot, skin, thinOutline);
    part(limbs[`foot${side}`], heel, skin, thinOutline);
    const toes = new THREE.SphereGeometry(0.014, 8, 6);
    for (let toe = 0; toe < 4; toe += 1) {
      const mesh = part(limbs[`foot${side}`], toes, skin, thinOutline);
      mesh.position.set(sign * (-0.026 + toe * 0.018), -0.048, 0.162 - toe * 0.012);
    }
  }

  const hips = bone();
  part(hips, new THREE.SphereGeometry(0.13, 18, 12).scale(1.16, 0.85, 0.86), dobok);

  const torso = bone();
  const jacket = lathe(
    [[0.192, -0.2], [0.172, -0.06], [0.15, 0.03], [0.15, 0.12], [0.163, 0.26], [0.168, 0.37], [0.14, 0.45], [0.075, 0.49], [0.05, 0.5]],
    26,
  ).scale(1.1, 1, 0.74);
  part(torso, jacket, dobok);
  const fold = new THREE.BoxGeometry(0.006, 0.17, 0.004);
  const opening = part(torso, fold, ink, null);
  opening.position.set(-0.05, -0.1, 0.139);
  opening.rotation.set(-0.16, -0.3, -0.16);
  for (const sign of [1, -1]) {
    const collar = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * 0.03, 0.515, -0.052),
      new THREE.Vector3(sign * 0.066, 0.5, -0.01),
      new THREE.Vector3(sign * 0.064, 0.45, 0.076),
      new THREE.Vector3(sign * 0.032, 0.36, 0.122),
      new THREE.Vector3(sign * -0.012, 0.25, 0.128),
    ]);
    part(torso, new THREE.TubeGeometry(collar, 22, 0.018, 8), ink, null);
  }
  const back = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.034, 0.515, -0.052),
    new THREE.Vector3(0, 0.515, -0.062),
    new THREE.Vector3(-0.034, 0.515, -0.052),
  ]);
  part(torso, new THREE.TubeGeometry(back, 8, 0.018, 8), ink, null);
  const band = part(torso, lathe([[0.155, 0.008], [0.163, 0.018], [0.163, 0.052], [0.155, 0.062]], 26).scale(1.1, 1, 0.76), belt, thinOutline);
  band.position.y = 0;
  part(torso, new THREE.BoxGeometry(0.056, 0.052, 0.04), belt, thinOutline).position.set(0.012, 0.034, 0.13);
  const tailShape = new THREE.BoxGeometry(0.034, 0.25, 0.01).translate(0, -0.125, 0);
  const franjaShape = new THREE.BoxGeometry(0.036, 0.009, 0.013);
  const oro = new THREE.MeshBasicMaterial({ color: "#e0b13a" });
  const tails = [-1, 1].map((sign) => {
    const tail = part(torso, tailShape, belt, thinOutline);
    tail.position.set(0.012 + sign * 0.016, 0.026, 0.143);
    if (sign === 1)
      for (let franja = 0; franja < dan; franja += 1) {
        const marca = new THREE.Mesh(franjaShape, oro);
        marca.position.set(0, -0.232 + franja * 0.02, 0);
        tail.add(marca);
      }
    return { tail, sign };
  });

  const neck = bone();
  part(neck, new THREE.CylinderGeometry(0.04, 0.046, 0.14, 12).translate(0, 0.05, 0), skin, thinOutline);

  const head = bone();
  head.scale.setScalar(1.14);
  part(head, new THREE.SphereGeometry(0.1, 24, 18).scale(0.88, 1.08, 0.94), skin, thinOutline);
  part(head, new THREE.SphereGeometry(0.06, 16, 12).scale(0.98, 0.78, 0.9).translate(0, -0.074, 0.028), skin, thinOutline);
  part(head, new THREE.SphereGeometry(0.1, 24, 18).scale(1.09, 1.14, 1.02).translate(0, 0.026, -0.03), hair, thinOutline);
  const lobe = new THREE.SphereGeometry(0.06, 16, 12);
  for (const [x, y, z, sx, sy, sz, tilt] of [
    [0.05, 0.085, 0.05, 1.05, 0.5, 0.85, -0.55],
    [-0.036, 0.093, 0.052, 1.0, 0.45, 0.82, 0.42],
    [0.09, 0.03, 0.022, 0.42, 1.1, 0.72, 0.1],
    [-0.09, 0.03, 0.022, 0.42, 1.1, 0.72, -0.1],
  ] as const) {
    const mesh = part(head, lobe, hair, thinOutline);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.rotation.z = tilt;
  }
  for (let index = 0; index < 11; index += 1) {
    const angle = (index / 10) * Math.PI * 1.22 + Math.PI - 0.35;
    const x = Math.cos(angle) * 0.098;
    const z = Math.sin(angle) * 0.092 - 0.012;
    const drop = 0.108 + (index % 3) * 0.014;
    const lock = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x * 0.92, 0.05, z),
      new THREE.Vector3(x * 1.16, -0.03, z * 1.12),
      new THREE.Vector3(x * 1.02, -0.07, z * 1.02 + 0.006),
      new THREE.Vector3(x * 1.26, -drop, z * 1.2),
    ]);
    const geometry = new THREE.TubeGeometry(lock, 12, 0.028, 7);
    part(head, geometry, hair, thinOutline);
    const tip = part(head, new THREE.SphereGeometry(0.027, 8, 6), hair, thinOutline);
    tip.position.set(x * 1.26, -drop, z * 1.2);
  }
  for (const sign of [1, -1]) {
    const eye = part(head, new THREE.SphereGeometry(0.0095, 10, 8), ink, null);
    eye.position.set(sign * 0.033, 0.006, 0.089);
    eye.scale.set(1.15, 0.95, 0.5);
    const brow = part(head, new THREE.BoxGeometry(0.032, 0.005, 0.006), hair, null);
    brow.position.set(sign * 0.034, 0.035, 0.086);
    brow.rotation.set(0, sign * 0.32, sign * -0.12);
    const lens = part(head, new THREE.TorusGeometry(0.023, 0.003, 8, 22), glasses, null);
    lens.position.set(sign * 0.032, 0.004, 0.1);
    lens.rotation.y = sign * 0.2;
    lens.scale.y = 0.82;
    const temple = part(head, new THREE.CylinderGeometry(0.0026, 0.0026, 0.07, 6), glasses, null);
    temple.position.set(sign * 0.071, 0.012, 0.068);
    temple.rotation.set(Math.PI / 2, 0, sign * 0.5);
  }
  const bridge = part(head, new THREE.CylinderGeometry(0.0028, 0.0028, 0.02, 6), glasses, null);
  bridge.position.set(0, 0.008, 0.104);
  bridge.rotation.z = Math.PI / 2;
  part(head, new THREE.SphereGeometry(0.011, 10, 8).scale(0.75, 1, 0.8).translate(0, -0.024, 0.092), skin, null);
  part(head, new THREE.SphereGeometry(0.012, 10, 8).scale(1.5, 0.42, 0.5).translate(0, -0.06, 0.085), lips, null);

  const DOWN = new THREE.Vector3(0, -1, 0);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const stretch = (holder: THREE.Object3D, from: V3, to: V3) => {
    holder.position.set(...from);
    a.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize();
    holder.quaternion.setFromUnitVectors(DOWN, a);
  };
  const aim = (holder: THREE.Object3D, at: V3, direction: V3, up: V3) => {
    holder.position.set(...at);
    a.set(...direction).normalize();
    b.set(...up).addScaledVector(a, -(up[0] * a.x + up[1] * a.y + up[2] * a.z));
    if (b.lengthSq() < 1e-4) b.set(a.z, 0, -a.x).addScaledVector(a, -(a.z * a.x - a.x * a.z));
    if (b.lengthSq() < 1e-4) b.set(1, 0, 0);
    b.normalize();
    c.crossVectors(b, a);
    holder.quaternion.setFromRotationMatrix(matrix.makeBasis(c, b, a));
  };
  const between = (from: V3, to: V3): V3 => [to[0] - from[0], to[1] - from[1], to[2] - from[2]];

  return {
    group,
    update(pose, time) {
      const joints = solve(pose);
      stretch(limbs.upperL, joints.shoulderL, joints.elbowL);
      stretch(limbs.upperR, joints.shoulderR, joints.elbowR);
      stretch(limbs.foreL, joints.elbowL, joints.wristL);
      stretch(limbs.foreR, joints.elbowR, joints.wristR);
      stretch(limbs.thighL, joints.hipL, joints.kneeL);
      stretch(limbs.thighR, joints.hipR, joints.kneeR);
      stretch(limbs.shinL, joints.kneeL, joints.ankleL);
      stretch(limbs.shinR, joints.kneeR, joints.ankleR);
      aim(limbs.handL, joints.wristL, between(joints.elbowL, joints.wristL), [0, 1, 0]);
      aim(limbs.handR, joints.wristR, between(joints.elbowR, joints.wristR), [0, 1, 0]);
      const toe = (direction: V3, height: number): V3 =>
        height > 0.02 && height < 0.1 ? [direction[0], direction[1] - 0.45, direction[2]] : direction;
      aim(limbs.footL, joints.ankleL, toe(pose.toeL, pose.footL[1]), between(joints.ankleL, joints.kneeL));
      aim(limbs.footR, joints.ankleR, toe(pose.toeR, pose.footR[1]), between(joints.ankleR, joints.kneeR));
      hands.forEach(({ closed, open }, index) => {
        const amount = pose.open[index]!;
        closed.visible = amount < 0.5;
        open.visible = !closed.visible;
      });
      aim(torso, joints.pelvis, joints.forward, joints.up);
      aim(hips, joints.pelvis, joints.forward, [0, 1, 0]);
      aim(neck, joints.neck, joints.headForward, joints.up);
      neck.position.set(...joints.neck).addScaledVector(b.set(...joints.up), -0.03);
      aim(head, joints.head, joints.headForward, [
        joints.up[0] * 0.5,
        joints.up[1] * 0.5 + 0.5,
        joints.up[2] * 0.5,
      ]);
      const sway = Math.sin(time * 2.1) * 0.05;
      tails.forEach(({ tail, sign }) => {
        tail.rotation.set(-0.12 + sway * 0.6, 0, sign * 0.16 + sway);
      });
      return joints;
    },
    dispose() {
      group.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      [dobok, ink, belt, skin, hair, glasses, lips, outline, thinOutline, oro].forEach((material) => material.dispose());
      halo?.dispose();
      franjaShape.dispose();
      ramp.dispose();
    },
  };
}

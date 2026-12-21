import { useMemo } from "react";
import { solve, turnY, type FigurePose, type V3 } from "@/lib/figure/solver";

type Trazo = { depth: number; node: React.ReactNode };

const inkColor = "var(--figure-ink)";
const dobokColor = "var(--figure-dobok)";
const skinColor = "#d9a07c";
const hairColor = "#2a1f1b";

/** Dibujo a tinta de una postura: se calcula con la misma cinemática que el modelo 3D. */
export function figureStrokes(pose: FigurePose, view: number) {
  const joints = solve(pose);
  const [cx, , cz] = pose.center;
  const project = (point: V3): V3 => {
    const turned = turnY([point[0] - cx, point[1], point[2] - cz], -view);
    return [
      Math.round(turned[0] * 1000) / 10,
      Math.round(-(turned[1] * 0.985 - turned[2] * 0.17) * 1000) / 10,
      turned[2],
    ];
  };
  const at = (point: V3) => {
    const [x, y] = project(point);
    return `${x} ${y}`;
  };
  const strokes: Trazo[] = [];
  const extent: V3[] = [];
  const limb = (key: string, points: V3[], width: number, bias: number) => {
    const projected = points.map(project);
    extent.push(...projected);
    const path = `M${points.map(at).join("L")}`;
    strokes.push({
      depth: projected.reduce((sum, p) => sum + p[2], 0) / points.length + bias,
      node: (
        <g key={key} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={path} stroke={inkColor} strokeWidth={width + 3.4} />
          <path d={path} stroke={dobokColor} strokeWidth={width} />
        </g>
      ),
    });
  };
  const toward = (from: V3, to: V3, k: number): V3 => [
    from[0] + (to[0] - from[0]) * k,
    from[1] + (to[1] - from[1]) * k,
    from[2] + (to[2] - from[2]) * k,
  ];
  const skin = (key: string, from: V3, to: V3, width: number, bias: number) => {
    const a = project(from);
    const b = project(to);
    extent.push(a, b);
    strokes.push({
      depth: (a[2] + b[2]) / 2 + bias,
      node: (
        <g key={key} strokeLinecap="round">
          <path d={`M${at(from)}L${at(to)}`} stroke={inkColor} strokeWidth={width + 3} />
          <path d={`M${at(from)}L${at(to)}`} stroke={skinColor} strokeWidth={width} />
        </g>
      ),
    });
  };
  const along = (from: V3, to: V3, extra: number): V3 => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1;
    return toward(from, to, 1 + extra / length);
  };

  for (const side of ["L", "R"] as const) {
    const index = side === "L" ? 0 : 1;
    const toe = side === "L" ? pose.toeL : pose.toeR;
    const ankle = joints[`ankle${side}`];
    const size = Math.hypot(...toe) || 1;
    const sole: V3 = [ankle[0], ankle[1] - 0.035, ankle[2]];
    skin(`foot${side}`, sole, [
      sole[0] + (toe[0] / size) * 0.13,
      sole[1] + (toe[1] / size) * 0.13,
      sole[2] + (toe[2] / size) * 0.13,
    ], 5.4, -0.02);
    limb(`leg${side}`, [joints[`hip${side}`], joints[`knee${side}`], toward(joints[`knee${side}`], ankle, 0.82)], 14.5, 0);
    const wrist = joints[`wrist${side}`];
    const elbow = joints[`elbow${side}`];
    const open = pose.open[index]! > 0.5;
    skin(`hand${side}`, wrist, along(elbow, wrist, open ? 0.12 : 0.03), open ? 4.6 : 8.4, 0.05);
    limb(`arm${side}`, [joints[`shoulder${side}`], elbow, toward(elbow, wrist, 0.86)], 9.6, 0.04);
  }

  const { shoulderL, shoulderR, hipL, hipR, chest, pelvis, forward } = joints;
  const spread = (point: V3, center: V3, k: number) => toward(center, point, k);
  const torso = [spread(shoulderL, chest, 0.98), spread(shoulderR, chest, 0.98), spread(hipR, pelvis, 1.55), spread(hipL, pelvis, 1.55)];
  const facingFront = turnY(forward, -view)[2];
  const frontAt = (point: V3, k: number): V3 => [point[0] + forward[0] * k, point[1] + forward[1] * k, point[2] + forward[2] * k];
  const waistL = toward(hipL, shoulderL, 0.14);
  const waistR = toward(hipR, shoulderR, 0.14);
  const waist = toward(pelvis, chest, 0.14);
  const knot = frontAt(waist, 0.1);
  strokes.push({
    depth: project(toward(pelvis, chest, 0.5))[2] + 0.015,
    node: (
      <g key="torso" strokeLinejoin="round" strokeLinecap="round">
        <path d={`M${torso.map(at).join("L")}Z`} fill={dobokColor} stroke={inkColor} strokeWidth={5.2} />
        <path d={`M${torso.map(at).join("L")}Z`} fill={dobokColor} stroke={dobokColor} strokeWidth={1.8} />
        {facingFront > -0.15 && (
          <path
            d={`M${at(toward(chest, shoulderL, 0.36))}L${at(frontAt(toward(pelvis, chest, 0.6), 0.08))}L${at(toward(chest, shoulderR, 0.36))}`}
            fill="none"
            stroke={inkColor}
            strokeWidth={3.6}
          />
        )}
        <path d={`M${at(spread(waistL, waist, 1.45))}L${at(spread(waistR, waist, 1.45))}`} stroke={inkColor} strokeWidth={5.4} />
        {facingFront > -0.15 && (
          <path
            d={`M${at(knot)}l-3.6 15M${at(knot)}l4.6 14`}
            stroke={inkColor}
            strokeWidth={3.2}
            fill="none"
          />
        )}
      </g>
    ),
  });

  const head = project(joints.head);
  const gaze = turnY(joints.headForward, -view);
  extent.push([head[0], head[1] - 14, 0], [head[0] - 12, head[1], 0], [head[0] + 12, head[1], 0]);
  const round = (value: number) => Math.round(value * 10) / 10;
  strokes.push({
    depth: head[2] + 0.06,
    node: (
      <g key="head" transform={`translate(${head[0]} ${head[1]})`}>
        <ellipse rx={11.6} ry={12.6} cx={round(-gaze[0] * 2.4)} cy={1} fill={hairColor} stroke={inkColor} strokeWidth={1.8} />
        <path d="M-11 3c-1 4 0 6-2 9 5 1 6-1 7-3M11 3c1 4 0 6 2 9-5 1-6-1-7-3" fill={hairColor} stroke={hairColor} strokeWidth={2} />
        {gaze[2] > -0.35 && (
          <g transform={`translate(${round(gaze[0] * 3.6)} 2.4)`}>
            <ellipse rx={round(6.4 + gaze[2] * 1.4)} ry={8.6} fill={skinColor} />
            <g fill="none" stroke="#7c2a24" strokeWidth={1.1} transform={`translate(${round(gaze[0] * 2.4)} -0.6)`}>
              {gaze[2] > 0.2 && <circle cx={-3.2} r={2.5} />}
              <circle cx={gaze[2] > 0.2 ? 3.2 : round(Math.sign(gaze[0]) * 2.4)} r={2.5} />
            </g>
            <path d="M-8-4c3-6 12-7 16 0-5-2-9-3-16 0Z" fill={hairColor} />
          </g>
        )}
      </g>
    ),
  });
  strokes.sort((first, second) => first.depth - second.depth);
  const xs = extent.map((p) => p[0]);
  const ys = extent.map((p) => p[1]);
  return {
    nodes: strokes.map((stroke) => stroke.node),
    box: {
      left: Math.min(...xs) - 9,
      right: Math.max(...xs) + 9,
      top: Math.min(...ys) - 6,
      bottom: Math.max(...ys) + 8,
    },
  };
}

export function FigureIcon({
  pose,
  view = 34,
  className,
  trazo,
  children,
}: {
  pose: FigurePose;
  view?: number;
  /** Recorrido de la mano o el pie que ejecuta. */
  trazo?: V3[];
  className?: string;
  children?: React.ReactNode;
}) {
  const { nodes, box } = useMemo(() => figureStrokes(pose, view), [pose, view]);
  const size = Math.max(box.right - box.left, box.bottom - box.top);
  const x = (box.left + box.right) / 2 - size / 2;
  const y = box.bottom - size;
  const estela = useMemo(() => {
    if (!trazo || trazo.length < 2) return null;
    const puntos = trazo.map((punto) => {
      const [px, py, pz] = turnY([punto[0] - pose.center[0], punto[1], punto[2] - pose.center[2]], -view);
      return [px * 100, -(py * 0.985 - pz * 0.17) * 100] as const;
    });
    const lados: [string[], string[]] = [[], []];
    puntos.forEach(([px, py], index) => {
      const a = puntos[Math.max(0, index - 1)]!;
      const b = puntos[Math.min(puntos.length - 1, index + 1)]!;
      const largo = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const grueso = (index / (puntos.length - 1)) * 7;
      const nx = (-(b[1] - a[1]) / largo) * grueso;
      const ny = ((b[0] - a[0]) / largo) * grueso;
      lados[0].push(`${(px + nx).toFixed(1)} ${(py + ny).toFixed(1)}`);
      lados[1].unshift(`${(px - nx).toFixed(1)} ${(py - ny).toFixed(1)}`);
    });
    return `M${[...lados[0], ...lados[1]].join("L")}Z`;
  }, [trazo, pose, view]);
  return (
    <svg
      className={className ? `figure-icon ${className}` : "figure-icon"}
      viewBox={[x, y, size, size].map((value) => value.toFixed(1)).join(" ")}
      aria-hidden="true"
    >
      <ellipse className="figure-icon__suelo" cx={0} cy={2} rx={46} ry={8} />
      {estela && <path className="figure-icon__estela" d={estela} />}
      {children}
      <g className="figure-icon__tinta">{nodes}</g>
    </svg>
  );
}

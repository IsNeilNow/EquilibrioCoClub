import {
  ArrowDown,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Flag,
  Hand,
  Heart,
  Octagon,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  RotateCw,
  Shield,
  StepForward,
  type LucideIcon,
} from "lucide-react";
import { useMemo } from "react";
import { FigureIcon } from "./FigureIcon";
import { movimientoDe } from "@/data/vocabularioMotion";
import { buildPose } from "@/lib/figure/moves";
import { blend, solve, type V3 } from "@/lib/figure/solver";

/** Camino de la mano o el pie que más se desplaza hasta la postura del icono. */
function estelaDe(slug: string): V3[] | undefined {
  const movimiento = movimientoDe(slug);
  if (!movimiento || slug === "twio-chagi" || !/chagi|makki|jireugi|chigi|sijak/.test(slug)) return undefined;
  const cuadros = movimiento.pasos.flatMap((paso) => paso.cuadros);
  const golpe = cuadros.findIndex((cuadro) => cuadro.golpe);
  const previo = cuadros[Math.max(0, golpe - 1)]!.pose;
  const [antes, ahora] = [solve(previo), solve(movimiento.icono)];
  const puntas = slug.endsWith("chagi") ? (["ankleL", "ankleR"] as const) : (["wristL", "wristR"] as const);
  const viaje = (punta: (typeof puntas)[number]) => Math.hypot(...ahora[punta].map((v, i) => v - antes[punta][i]!));
  const punta = viaje(puntas[0]) > viaje(puntas[1]) ? puntas[0] : puntas[1];
  return Array.from({ length: 12 }, (_, i) => solve(blend(previo, movimiento.icono, i / 11))[punta]);
}

/** Qué quiere decir cada término, en una marca y una palabra. */
const significado: Record<string, [LucideIcon, string]> = {
  charyeot: [Flag, "firmes"],
  "kyeong-nye": [ArrowDown, "reverencia"],
  junbi: [Shield, "listo"],
  sijak: [Play, "iniciar"],
  geuman: [Octagon, "alto"],
  baro: [RotateCcw, "volver"],
  swieo: [Pause, "descansar"],
  dora: [RotateCw, "girar"],
  kyesok: [StepForward, "seguir"],
  kalyeo: [ArrowLeftRight, "separar"],
  "juchum-seogi": [ArrowDownToLine, "jinete"],
  "ap-seogi": [ArrowRight, "paso corto"],
  "ap-kubi": [ArrowRight, "base larga"],
  "dwit-kubi": [Shield, "base atrás"],
  "moa-seogi": [Flag, "pies juntos"],
  "beom-seogi": [ArrowUp, "tigre"],
  "hakdari-seogi": [ArrowUp, "grulla"],
  "ap-chagi": [ArrowRight, "frontal"],
  "dollyo-chagi": [RotateCcw, "circular"],
  "yeop-chagi": [ArrowRight, "lateral"],
  "dwit-chagi": [Redo2, "hacia atrás"],
  "naeryeo-chagi": [ArrowDown, "descendente"],
  "huryeo-chagi": [Redo2, "gancho"],
  "twio-chagi": [ArrowUp, "en salto"],
  "mireo-chagi": [ArrowRight, "empuje"],
  "arae-makki": [ArrowDown, "baja"],
  "momtong-makki": [Shield, "media"],
  "eolgul-makki": [ArrowUp, "alta"],
  "hansonnal-makki": [Hand, "canto"],
  jireugi: [ArrowRight, "puño"],
  chigi: [RotateCw, "codo"],
  chireugi: [ArrowRight, "dedos"],
  sabeomnim: [Flag, "maestro"],
  kwanjangnim: [Flag, "director"],
  kamsahamnida: [Heart, "gracias"],
};

const inkColor = "var(--figure-ink)";
const numeros = ["hana", "dul", "set", "net", "daseot", "yeoseot", "ilgop", "yeodeol", "ahop", "yeol"];
const numerosSino = ["il", "i", "sam", "sa", "o", "yuk", "chil", "pal", "gu", "sip"];
const cinturones = ["ti", "gup", "dan", "poom"];
const numeroDe = (slug: string) => Math.max(numeros.indexOf(slug), numerosSino.indexOf(slug)) + 1;
const guardiaIzquierda = buildPose({ stance: "guardia", front: "L", arms: "guardia", side: "L" });
const patadaCombate = buildPose({ kick: "dollyo", arms: "guardia", side: "R" });

function Mano({ dedos, x, espejo }: { dedos: number; x: number; espejo: boolean }) {
  const puntas: [number, number, number][] = [[13, 46, 8], [21, 42, 2], [29, 43, -3], [37, 47, -9]];
  return (
    <g transform={`translate(${x} 0) ${espejo ? "scale(-1 1) translate(-50 0)" : ""}`} stroke={inkColor} strokeLinecap="round">
      {puntas.map(([px, py, tilt], index) => {
        const arriba = dedos > index;
        const d = arriba ? `M${px + 1} ${py + 10}l${-tilt / 2} -30` : `M${px + 1} ${py + 8}v-6`;
        return (
          <g key={px} fill="none">
            <path d={d} strokeWidth={10.5} />
            <path d={d} strokeWidth={7} stroke="#d9a07c" />
          </g>
        );
      })}
      <path d="M9 50c0-5 32-6 33 0l-1 18c-1 8-5 12-7 16H18c-3-6-8-12-9-34Z" fill="#d9a07c" strokeWidth={2} />
      <g fill="none">
        <path d={dedos > 4 ? "M12 66 2 52" : "M12 70l14-6"} strokeWidth={11} />
        <path d={dedos > 4 ? "M12 66 2 52" : "M12 70l14-6"} strokeWidth={7.4} stroke="#d9a07c" />
      </g>
      <path d="M14 84h24l2 13H12Z" fill="var(--figure-dobok)" strokeWidth={2} />
    </g>
  );
}

function Objeto({ slug }: { slug: string }) {
  const numero = numeroDe(slug);
  if (numero)
    return (
      <svg className="figure-icon" viewBox={numero > 5 ? "-4 0 108 100" : "-29 0 108 100"} aria-hidden="true">
        <Mano dedos={Math.min(5, numero)} x={0} espejo={numero > 5} />
        {numero > 5 && <Mano dedos={numero - 5} x={51} espejo={false} />}
      </svg>
    );
  if (slug === "dojang")
    return (
      <svg className="figure-icon" viewBox="0 0 100 100" aria-hidden="true">
        <g stroke={inkColor} strokeWidth="2.400" strokeLinejoin="round" strokeLinecap="round">
          <path d="M20 52h60v30H20Z" fill="var(--figure-dobok)" />
          <path d="M20 52v30M36 52v30M64 52v30M80 52v30" stroke="#9c2a24" strokeWidth="5" />
          <path d="M40 82V60h20v22M50 60v22M40 67h20M40 74h20" fill="#efd9ae" />
          <path d="M6 50c14-3 22-12 28-24h32c6 12 14 21 28 24-12 5-76 5-88 0Z" fill="#39423f" />
          <path d="M34 26c10 3 22 3 32 0M24 42l7-14M38 45l4-17M50 46V28M62 45l-4-17M76 42l-7-14" fill="none" stroke="#f4ead3" strokeWidth="1.400" />
          <path d="M10 88h80M16 82h68v6H16Z" fill="#b9a27c" />
        </g>
      </svg>
    );
  if (slug === "dobok")
    return (
      <svg className="figure-icon" viewBox="0 0 100 100" aria-hidden="true">
        <g stroke={inkColor} strokeWidth="2.400" strokeLinejoin="round" strokeLinecap="round">
          <path d="m36 14-20 9-9 27 13 5 8-16v27h44V39l8 16 13-5-9-27-20-9-14 8Z" fill="var(--figure-dobok)" />
          <path d="m37 15 13 26 13-26" fill="none" strokeWidth="5" />
          <path d="M27 53h46" strokeWidth="6" />
          <path d="m49 54-7 17m9-17 7 16" strokeWidth="4" fill="none" />
          <path d="M30 70h40l5 24H56l-6-16-6 16H25Z" fill="var(--figure-dobok)" />
        </g>
      </svg>
    );
  if (cinturones.includes(slug))
    return (
      <svg className="figure-icon" viewBox="0 0 100 100" aria-hidden="true">
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {["#f4efe3", "#e0b13a", "#2f8f4e", "#2f6fb4", "#b9302a", inkColor].map((color, index) => (
            <g key={index} transform={`translate(0 ${index * 10.500})`}>
              <path d="M14 20c22 7 50 7 72 0" stroke={inkColor} strokeWidth="9.500" />
              <path d="M14 20c22 7 50 7 72 0" stroke={color} strokeWidth="6.500" />
            </g>
          ))}
          <path d="m50 79-11 16m11-16 12 15" stroke={inkColor} strokeWidth="7" />
          <path d="M44 74h12v9H44Z" fill={inkColor} stroke="#f4ead3" strokeWidth="1.200" />
          <path d="m42 90 4 3" stroke={"#d8a441"} strokeWidth="2.600" />
        </g>
      </svg>
    );
  if (slug === "poomsae")
    return (
      <svg className="figure-icon" viewBox="0 0 100 100" aria-hidden="true">
        <g fill="#b9302a" opacity=".85">
          <path d="M12 12h76v12H12ZM20 44h60v12H20ZM12 76h76v12H12ZM44 24h12v52H44Z" />
        </g>
        <g fill={inkColor}>
          {[[18, 18], [82, 18], [26, 50], [74, 50], [18, 82], [82, 82], [50, 18], [50, 82]].map(([x, y], index) => (
            <circle key={index} cx={x} cy={y} r="3.600" />
          ))}
        </g>
        <circle cx="50" cy="50" r="13" fill="#f4ead3" stroke={inkColor} strokeWidth="2" />
        <path d="M50 37a13 13 0 0 1 0 26 6.500 6.500 0 0 1 0-13 6.500 6.500 0 0 0 0-13Z" fill={inkColor} />
      </svg>
    );
  if (slug === "kyorugi")
    return (
      <span className="figure-icon-duo">
        <FigureIcon pose={patadaCombate} view={-74} />
        <FigureIcon pose={guardiaIzquierda} view={74} />
      </span>
    );
  return null;
}

const conObjeto = new Set([...numeros, ...numerosSino, ...cinturones, "dojang", "dobok", "poomsae", "kyorugi"]);
const leyenda: Record<string, string> = {
  dojang: "sala",
  dobok: "uniforme",
  ti: "cinturón",
  poomsae: "forma",
  kyorugi: "combate",
  kyokpa: "rotura",
  gup: "grado",
  dan: "cinturón negro",
  poom: "rojo y negro",
};

export function VocabularyIcon({ slug }: { slug: string }) {
  const movimiento = movimientoDe(slug);
  const marca = significado[slug];
  const trazo = useMemo(() => estelaDe(slug), [slug]);
  const Marca = marca?.[0];
  const numero = numeroDe(slug);
  return (
    <span className="vocabulary-icon">
      <span className="vocabulary-icon__art">
        {conObjeto.has(slug) ? (
          <Objeto slug={slug} />
        ) : (
          movimiento && (
            <FigureIcon pose={movimiento.icono} view={movimiento.vista} trazo={trazo}>
              {slug === "kyokpa" && (
                <g stroke={inkColor} strokeWidth="2" fill="#c08a4e">
                  <path d="m-112-152 14 4-5 14 7 6-5 13-17-4ZM-90-147l11 3-6 40-10-3 4-13-6-7Z" />
                </g>
              )}
            </FigureIcon>
          )
        )}
      </span>
      <small>
        {Marca && <Marca aria-hidden="true" />}
        {marca?.[1] ?? leyenda[slug] ?? (numero ? `número ${numero}` : "")}
      </small>
    </span>
  );
}

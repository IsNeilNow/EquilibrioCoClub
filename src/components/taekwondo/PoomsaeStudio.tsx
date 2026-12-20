import { useMemo, useState } from "react";
import { figureStrokes } from "./FigureIcon";
import { MovementPlayer } from "./MovementPlayer";
import { pasosDeForma, type PasoFigura } from "@/data/poomsaeForms";

const TRIGRAMAS = ["111", "110", "101", "100", "011", "010", "001", "000"];

/** Colores del recorrido, tomados de los esquemas del club. */
const RECORRIDOS = ["#e0b13a", "#e48a1f", "#e48a1f", "#2f8f4e", "#2f8f4e", "#2f86c4", "#2f86c4", "#8a5a34"];

function Trigrama({ index, x, y }: { index: number; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="var(--hanji-ink)">
      {[...(TRIGRAMAS[index - 1] ?? "111")].reverse().map((linea, fila) =>
        linea === "1" ? (
          <rect key={fila} y={fila * 13} width={46} height={7} />
        ) : (
          <g key={fila}>
            <rect y={fila * 13} width={20} height={7} />
            <rect x={26} y={fila * 13} width={20} height={7} />
          </g>
        ),
      )}
    </g>
  );
}

/** Lámina del recorrido completo: se genera con los mismos pasos que reproduce el modelo 3D. */
function Lamina({ index, pasos }: { index: number; pasos: PasoFigura[] }) {
  const escala = 150;
  const figuras = useMemo(() => {
    const usados: { x: number; y: number }[] = [];
    return pasos.slice(0, -1).map((paso) => {
      const [cx, , cz] = paso.final.center;
      const base = { x: cx * escala * 1.35, y: cz * escala * 1.6 };
      const desvios = [0, 46, -46, 92, -92, 138, -138, 184, -184, 230, -230];
      const libre =
        desvios.find((dx) =>
          usados.every((otro) => Math.abs(otro.x - base.x - dx) > 40 || Math.abs(otro.y - base.y) > 88),
        ) ?? 0;
      const lugar = { x: base.x + libre, y: base.y };
      usados.push(lugar);
      return { paso, ...lugar, dibujo: figureStrokes(paso.final, 0) };
    });
  }, [pasos]);
  const xs = figuras.map((f) => f.x);
  const ys = figuras.map((f) => f.y);
  const caja = {
    x: Math.min(...xs) - 60,
    y: Math.min(...ys) - 105,
    w: Math.max(...xs) - Math.min(...xs) + 120,
    h: Math.max(...ys) - Math.min(...ys) + 150,
  };
  const fondo = Math.max(...pasos.map((paso) => paso.final.center[2])) * escala * 1.6;
  const color = RECORRIDOS[index - 1];
  return (
    <svg className="poomsae-sheet" viewBox={`${caja.x} ${caja.y} ${caja.w} ${caja.h}`} role="img" aria-label="Lámina con el recorrido completo de la forma">
      <g fill={color} opacity={0.42}>
        {[0, fondo / 2, fondo].map((y) => (
          <rect key={y} x={caja.x + 14} width={caja.w - 28} y={y - 34} height={40} />
        ))}
        <rect x={-28} width={56} y={-34} height={fondo + 40} />
      </g>
      {figuras.map(({ paso, x, y, dibujo }, orden) => (
        <g
          key={`${paso.numero}-${orden}`}
          className="poomsae-sheet__figure"
          style={{ animationDelay: `${orden * 28}ms` }}
        >
          <g transform={`translate(${x} ${y}) scale(0.5)`}>{dibujo.nodes}</g>
          <text x={x} y={y + 17} textAnchor="middle">{paso.numero}</text>
        </g>
      ))}
      <Trigrama index={index} x={caja.x + 18} y={caja.y + 14} />
    </svg>
  );
}

export function PoomsaeStudio({ index, titulo }: { index: number; titulo: string }) {
  const pasos = useMemo(() => pasosDeForma(index), [index]);
  const [modelo, setModelo] = useState(false);
  const guion = useMemo(
    () =>
      pasos?.map((paso) => ({
        etiqueta: paso.numero,
        texto: paso.lado
          ? `${paso.detalle} Ejecuta el lado ${paso.lado === "L" ? "izquierdo" : "derecho"}.`
          : paso.detalle,
        nombre: paso.nombre,
        posicion: paso.posicion,
        kiap: paso.kiap,
        cuadros: paso.cuadros,
        final: paso.final,
      })),
    [pasos],
  );
  if (!pasos || !guion) return null;

  return (
    <div className="poomsae-studio">
      <div className="poomsae-studio__tabs" role="group" aria-label="Vista de la forma">
        <button type="button" aria-pressed={!modelo} onClick={() => setModelo(false)}>Lámina</button>
        <button type="button" aria-pressed={modelo} onClick={() => setModelo(true)}>Modelo 3D paso a paso</button>
      </div>
      {modelo ? (
        <div className="poomsae-studio__model">
          <MovementPlayer titulo={titulo} pasos={guion} automatico camara={[1.3, 2.1, 4.4]} vista={0} recorrido={RECORRIDOS[index - 1]} />
        </div>
      ) : (
        <button type="button" className="poomsae-studio__sheet" onClick={() => setModelo(true)} aria-label={`Convertir la lámina de ${titulo} en modelo 3D`}>
          <Lamina index={index} pasos={pasos} />
          <span className="poomsae-studio__cta">Toca la lámina para verla en 3D</span>
        </button>
      )}
    </div>
  );
}

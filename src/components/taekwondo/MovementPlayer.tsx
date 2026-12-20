import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FigureIcon } from "./FigureIcon";
import { MovementStage } from "./MovementStage";
import type { Cuadro } from "@/data/poomsaeForms";
import type { Nombre } from "@/data/techniqueWords";
import type { FigurePose, V3 } from "@/lib/figure/solver";

export type PasoReproductor = {
  etiqueta: string;
  texto: string;
  nombre: Nombre;
  posicion?: Nombre;
  kiap?: boolean;
  cuadros: Cuadro[];
  final: FigurePose;
};

export function DesgloseNombre({ nombre, titulo }: { nombre: Nombre; titulo: string }) {
  return (
    <div className="word-breakdown">
      <p className="word-breakdown__title">{titulo}</p>
      <dl className="word-breakdown__full">
        <div>
          <dt>Coreano</dt>
          <dd>
            <span lang="ko">{nombre.hangul}</span>
            <small>{nombre.romanizacion}</small>
          </dd>
        </div>
        <div>
          <dt>Español</dt>
          <dd>{nombre.es}</dd>
        </div>
        <div>
          <dt>English</dt>
          <dd lang="en">{nombre.en}</dd>
        </div>
      </dl>
      {nombre.palabras.length > 1 && (
        <ul className="word-breakdown__words">
          {nombre.palabras.map((palabra, index) => (
            <li key={`${palabra.romanizacion}-${index}`}>
              <strong lang="ko">{palabra.hangul}</strong>
              <em>{palabra.romanizacion}</em>
              <span>{palabra.es}</span>
              <span lang="en">{palabra.en}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type Props = {
  titulo: string;
  pasos: PasoReproductor[];
  automatico?: boolean;
  camara?: V3;
  vista?: number;
  recorrido?: string;
  beltColor?: string;
  children?: ReactNode;
};

export function MovementPlayer({
  titulo,
  pasos,
  automatico = false,
  camara,
  vista = 24,
  recorrido,
  beltColor,
  children,
}: Props) {
  const [indice, setIndice] = useState(0);
  const [repeticion, setRepeticion] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(automatico);
  const [lento, setLento] = useState(false);
  const tira = useRef<HTMLOListElement>(null);
  const paso = pasos[indice]!;

  const ir = useCallback(
    (destino: number) => {
      setIndice(Math.min(pasos.length - 1, Math.max(0, destino)));
      setRepeticion((valor) => valor + 1);
    },
    [pasos.length],
  );
  const elegir = (destino: number) => {
    setReproduciendo(false);
    ir(destino);
  };
  const alTerminar = useCallback(
    () => ir(indice === pasos.length - 1 ? 0 : indice + 1),
    [indice, ir, pasos.length],
  );

  useEffect(() => {
    const lista = tira.current;
    const activo = lista?.children[indice];
    if (!lista || !(activo instanceof HTMLElement)) return;
    lista.scrollTo({
      left: activo.offsetLeft - lista.clientWidth / 2 + activo.clientWidth / 2,
      behavior: "smooth",
    });
  }, [indice]);

  return (
    <div className="movement-player">
      <div className="movement-player__main">
        <div className="movement-player__viewport">
          <MovementStage
            pasos={pasos}
            indice={indice}
            repeticion={repeticion}
            reproduciendo={reproduciendo}
            velocidad={lento ? 0.45 : 1}
            onFin={alTerminar}
            label={titulo}
            camara={camara}
            recorrido={recorrido}
            beltColor={beltColor}
          >
            {children}
          </MovementStage>
          <span className="movement-player__count">
            Paso {indice + 1} / {pasos.length}
          </span>
          {paso.kiap && <span className="movement-player__kiap" lang="ko">기합 · ¡Kihap!</span>}
          <span className="movement-player__hint">Arrastra para girar</span>
        </div>
        <div className="movement-player__info" aria-live={reproduciendo ? "off" : "polite"}>
          <p className="movement-player__step">
            <span>{paso.etiqueta}</span>
            {paso.texto}
          </p>
          <DesgloseNombre nombre={paso.nombre} titulo="Técnica, palabra por palabra" />
          {paso.posicion && <DesgloseNombre nombre={paso.posicion} titulo="Posición de los pies" />}
        </div>
      </div>
      <div className="movement-player__controls">
        <button type="button" onClick={() => elegir(indice - 1)} disabled={indice === 0} aria-label="Paso anterior">
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className="movement-player__play"
          onClick={() => setReproduciendo((valor) => !valor)}
          aria-pressed={reproduciendo}
        >
          {reproduciendo ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {reproduciendo ? "Pausar" : "Automático"}
        </button>
        <button type="button" onClick={() => elegir(indice + 1)} disabled={indice === pasos.length - 1} aria-label="Paso siguiente">
          <ChevronRight aria-hidden="true" />
        </button>
        <button type="button" onClick={() => ir(indice)}>
          <RotateCcw aria-hidden="true" /> Repetir paso
        </button>
        <button type="button" onClick={() => setLento((valor) => !valor)} aria-pressed={lento}>
          Cámara lenta
        </button>
      </div>
      <ol ref={tira} className="movement-player__strip" aria-label={`Pasos de ${titulo}`}>
        {pasos.map((item, index) => (
          <li key={`${item.etiqueta}-${index}`}>
            <button
              type="button"
              onClick={() => elegir(index)}
              aria-current={index === indice ? "step" : undefined}
              aria-label={`Paso ${index + 1}: ${item.nombre.es}`}
            >
              <FigureIcon pose={item.final} view={vista} />
              <span>{item.etiqueta}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

import { useState, type CSSProperties } from "react";
import { DanScene } from "./DanScene";
import { GrowthTreeScene } from "./GrowthTreeScene";
import { danes, etapasArbol } from "@/data/beltJourney";
import { grados } from "@/data/home";

const blackBeltStage = grados.length - 1;

export function BeltJourney() {
  const [etapa, setEtapa] = useState(0);
  const [dan, setDan] = useState(1);
  const grado = grados[etapa]!;
  const historia = etapasArbol[etapa]!;
  const detalle = danes[dan - 1]!;
  const elegirDan = (valor: number) => {
    setEtapa(blackBeltStage);
    setDan(valor);
  };

  return (
    <div className="belt-journey" style={{ "--belt-color": grado.hex } as CSSProperties}>
      <div className="belt-journey__belts" role="group" aria-label="Elige un cinturón">
        {grados.map((item, index) => (
          <button
            key={item.c}
            type="button"
            aria-pressed={index === etapa}
            onClick={() => setEtapa(index)}
            style={{ "--belt-color": item.hex } as CSSProperties}
          >
            <svg viewBox="0 0 100 56" aria-hidden="true">
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path className="belt-journey__edge" d="M5 18c26 8 64 8 90 0M47 24 30 49m23-25 18 25" />
                <path className="belt-journey__cloth" d="M5 18c26 8 64 8 90 0M47 24 30 49m23-25 18 25" />
              </g>
              <rect className="belt-journey__knot" x="41" y="15" width="18" height="15" rx="4" />
            </svg>
            <strong>{item.c}</strong>
            <small>{item.n}</small>
          </button>
        ))}
      </div>

      <div className="belt-journey__stage">
        <div className="growth-tree">
          <GrowthTreeScene etapa={etapa} dan={dan} label={`${historia.titulo}: el árbol en el cinturón ${grado.c}`} />
          <input
            type="range"
            min={0}
            max={blackBeltStage}
            step={1}
            value={etapa}
            onChange={(event) => setEtapa(Number(event.target.value))}
            aria-label="Crecimiento, de la semilla al árbol"
            aria-valuetext={`${grado.c}: ${historia.titulo}`}
          />
          <p className="growth-tree__scale" aria-hidden="true"><span>Semilla</span><span>Árbol</span></p>
        </div>
        <div className="belt-journey__info" aria-live="polite">
          <p className="eyebrow">Cinturón {grado.c} · {grado.n}</p>
          <h3>{historia.titulo}</h3>
          <p>{historia.filosofia}</p>
          <p className="belt-journey__study"><strong>Qué se trabaja</strong>{historia.estudio}</p>
          {etapa < blackBeltStage && (
            <button type="button" className="belt-journey__next" onClick={() => setEtapa(etapa + 1)}>
              Hacer crecer →
            </button>
          )}
        </div>
      </div>

      <div className="dan-panel">
        <div>
          <p className="eyebrow">단 · Los nueve danes</p>
          <h3>Después del negro, el árbol sigue creciendo</h3>
        </div>
        <div className="dan-panel__list" role="group" aria-label="Elige un dan">
          {danes.map((item) => (
            <button key={item.dan} type="button" aria-pressed={etapa === blackBeltStage && item.dan === dan} onClick={() => elegirDan(item.dan)}>
              <strong>{item.dan}.º</strong>
              <span lang="ko">{item.hangul}</span>
            </button>
          ))}
        </div>
        <div className="dan-panel__detail" aria-live="polite">
          <div className="dan-panel__scene">
            <DanScene key={dan} dan={dan} label={`${detalle.dan}.º Dan, gestos inspirados en ${detalle.poomsae}`} />
            <span>Gestos inspirados en {detalle.poomsae}</span>
          </div>
          <div key={`texto-${dan}`} className="dan-panel__text">
            <p className="dan-panel__name"><span lang="ko">{detalle.hangul}</span> {detalle.romanizacion} · {detalle.dan}.º Dan</p>
            <h4>{detalle.etapa}</h4>
            <p>{detalle.significado}</p>
          <dl>
            <div><dt>Poomsae de estudio</dt><dd>{detalle.poomsae} <span lang="ko">{detalle.hangulPoomsae}</span></dd></div>
            <div><dt>Tiempo previo</dt><dd>{detalle.espera}</dd></div>
            <div><dt>Edad mínima</dt><dd>{detalle.edad} años</dd></div>
          </dl>
          </div>
        </div>
        <p className="dan-panel__note">Tiempos y edades de referencia del Kukkiwon; confirma los requisitos vigentes con tu maestro.</p>
      </div>
    </div>
  );
}

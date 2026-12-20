import { useState } from "react";
import { InteractiveSymbolScene, PyramidScene } from "@/components/taekwondo/InteractiveSymbolScene";
import { SymbolEmblem } from "@/components/taekwondo/SymbolEmblem";

type IdentityId = "cobra" | "rosa" | "taegeuk";

const identities: {
  id: IdentityId;
  label: string;
  hangul: string;
  description: string;
}[] = [
  {
    id: "cobra",
    label: "La cobra · VIPER",
    hangul: "용기",
    description:
      "La cobra es nuestro escudo de armas y representa VIPER, el sistema de combate creado en la Fundación. Más que una técnica, expresa una filosofía de supervivencia y control basada en dos fases: agarrar y golpear.",
  },
  {
    id: "rosa",
    label: "Rosa",
    hangul: "강인함",
    description:
      "Representa la esencia de la mujer en nuestra Fundación. Sus pétalos simbolizan belleza, gracia y sensibilidad; sus espinas, fuerza, determinación y capacidad de defensa. Es equilibrio entre delicadeza exterior y poder interior inquebrantable.",
  },
  {
    id: "taegeuk",
    label: "Yin-yang en movimiento",
    hangul: "조화",
    description:
      "El símbolo clásico, rodeado de aspas, representa un ciclo perpetuo. El giro desdibuja los límites entre blanco y negro y crea un gris integrador: el equilibrio también consiste en aceptar el cambio constante.",
  },
];

const priorityLevels = [
  {
    title: "BIENESTAR",
    detail:
      "Es la base de todo. Cuida tu cuerpo, atiende tus lesiones y adapta el entrenamiento con ayuda de tu profesor.",
  },
  {
    title: "FAMILIA",
    detail:
      "La familia ofrece apoyo y afecto. Estar presente para tus seres queridos también forma parte de una vida equilibrada.",
  },
  {
    title: "ESTUDIO",
    detail:
      "El estudio construye tu futuro. Organiza tu tiempo y recuerda que entrenar también puede despejar la mente.",
  },
  {
    title: "TRABAJO",
    detail:
      "Cumplir tus responsabilidades es fundamental. Habla con tu profesor para encontrar una forma sostenible de seguir entrenando.",
  },
  {
    title: "EQUILIBRIO",
    detail:
      "El objetivo es balancear salud, familia, estudio, trabajo y entrenamiento. No podemos estar en todas partes, y eso está bien.",
  },
];

export function HomeIdentityLab() {
  const [activeIdentity, setActiveIdentity] = useState<IdentityId>("cobra");
  const [activePriority, setActivePriority] = useState(0);
  const identity = identities.find(({ id }) => id === activeIdentity) ?? identities[0];
  const priority = priorityLevels[activePriority];

  return (
    <section
      id="identidad"
      data-home-scene="history"
      className="identity-lab relative overflow-hidden border-y border-border"
    >
      <div className="mx-auto max-w-[90rem] px-6 py-20 sm:px-8 sm:py-28 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <p className="eyebrow">02 — Símbolos de equilibrio</p>
            <h2 className="mt-3 max-w-3xl text-4xl uppercase sm:text-6xl">
              Un símbolo también
              <span className="text-primary"> entrena.</span>
            </h2>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Explora los símbolos que acompañan el camino de Equilibrio.
              Cada uno traduce una actitud del dojang y se activa con teclado,
              toque o puntero.
            </p>
          </div>
          <div className="identity-lab__display" aria-live="polite">
            <div className={`identity-lab__mark identity-lab__mark--${identity.id}`}>
              <InteractiveSymbolScene kind={identity.id} label={identity.label} />
            </div>
            <div>
              <p className="font-display text-xs uppercase tracking-[0.2em] text-primary">
                {identity.hangul}
              </p>
              <h3 className="mt-2 text-2xl uppercase">{identity.label}</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                {identity.description}
              </p>
            </div>
          </div>
        </div>
        <div className="identity-lab__tabs mt-10 grid sm:grid-cols-3" role="tablist" aria-label="Símbolos de identidad">
          {identities.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === activeIdentity}
              className="identity-lab__tab"
              onClick={() => setActiveIdentity(item.id)}
            >
              <SymbolEmblem kind={item.id} />
              <span>{item.hangul}</span>
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-12 border-t border-border/80 pt-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">03 — La pirámide del equilibrio</p>
            <h2 className="mt-3 text-3xl uppercase sm:text-5xl">
              Organizar para <span className="text-primary">avanzar.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              El recorrido empieza por el bienestar, pasa por la familia, el
              estudio y el trabajo, y busca el equilibrio en la vida diaria.
            </p>
          </div>
          <div className="identity-lab__pyramid-wrap">
            <PyramidScene
              niveles={priorityLevels.map(({ title }) => title)}
              activo={activePriority}
              onSelect={setActivePriority}
            />
            <div className="pyramid-levels" role="group" aria-label="Niveles de la pirámide, de la cima a la base">
              {priorityLevels.map((level, index) => (
                <button
                  key={level.title}
                  type="button"
                  className="pyramid-levels__button"
                  onClick={() => setActivePriority(index)}
                  aria-pressed={index === activePriority}
                  aria-label={`Nivel ${index + 1}: ${level.title}`}
                >
                  <span>{index + 1}</span>
                  {level.title}
                </button>
              ))}
            </div>
            <div className="identity-lab__pyramid-detail" aria-live="polite">
              <span>{String(activePriority + 1).padStart(2, "0")}</span>
              <div>
                <strong>{priority.title}</strong>
                <p>{priority.detail}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-16 border-t border-border/80 pt-10">
          <p className="eyebrow">Jerarquía Sambombi</p>
          <h3 className="mt-3 text-3xl uppercase">
            Poder <span className="text-primary">responsable.</span>
          </h3>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            El Maestro Sambombi lidera el grupo y porta el uniforme negro. Su
            poder no significa dominar a otros: es la responsabilidad de guiar,
            proteger, enseñar con el ejemplo y tomar decisiones en beneficio de
            la comunidad.
          </p>
          <blockquote className="mt-6 max-w-3xl border-l-2 border-primary pl-5 text-sm leading-relaxed text-foreground">
            <strong className="text-primary">Poder:</strong> la capacidad de
            liderar con responsabilidad, proteger con valentía y actuar con
            determinación al servicio de la comunidad.
          </blockquote>
        </div>
      </div>
    </section>
  );
}

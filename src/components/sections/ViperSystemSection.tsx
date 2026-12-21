import { InteractiveSymbolScene } from "@/components/taekwondo/InteractiveSymbolScene";

const principles = [
  {
    number: "01",
    title: "La cobra y su filosofía",
    description:
      "En la naturaleza, la cobra observa y espera el momento oportuno en lugar de gastar energía en un choque innecesario. VIPER adopta esa idea: leer el movimiento y convertir la energía del ataque en una oportunidad de control.",
  },
  {
    number: "02",
    title: "El agarre · La mordida",
    description:
      "Ante trayectorias rectas o circulares, el sistema busca interceptar el movimiento y tomar control en el contacto, reduciendo la iniciativa del oponente sin oponer fuerza de manera rígida.",
  },
  {
    number: "03",
    title: "El golpe · El veneno",
    description:
      "El agarre es el puente, no el objetivo. Una vez establecido el control, la respuesta se enlaza de forma directa y decidida. Ambas fases se practican progresivamente y con supervisión.",
  },
  {
    number: "04",
    title: "Recto frente a circular",
    description:
      "Ante un ataque recto, la defensa busca una trayectoria circular para desviar e intentar el agarre; si no se establece, mantiene la fluidez circular. Ante un ataque circular, busca interceptar y controlar; si el agarre falla, responde con una entrada directa. La idea es adaptarse, no chocar fuerza contra fuerza.",
  },
];

export function ViperSystemSection() {
  return (
    <section
      id="viper"
      className="viper-system border-y border-border bg-card/30"
      aria-labelledby="viper-title"
    >
      <div className="mx-auto max-w-[90rem] px-6 py-16 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(19rem,0.82fr)_minmax(0,1.18fr)] lg:items-center">
          <div className="viper-system__visual">
            <InteractiveSymbolScene kind="cobra" label="Cobra VIPER en posición de alerta" />
            <span className="viper-system__visual-label">VIPER · 코브라</span>
          </div>
          <div>
            <p className="eyebrow">Sistema de combate · Equilibrio</p>
            <h2
              id="viper-title"
              className="mt-3 text-4xl uppercase sm:text-6xl"
            >
              VIPER: el arte
              <span className="text-primary"> de la cobra.</span>
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              La cobra encarna la filosofía de combate de nuestra Fundación:
              observar, interceptar y transformar la energía del ataque en una
              oportunidad de control. Su mecánica se resume en dos fases
              inseparables: agarrar y golpear.
            </p>
          </div>
        </div>
        <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2">
          {principles.map((principle) => (
            <article data-card
              key={principle.number}
              className="bg-background p-6 sm:p-8"
            >
              <span className="font-display text-xs text-primary">
                {principle.number} / VIPER
              </span>
              <h3 className="mt-4 text-xl uppercase">{principle.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {principle.description}
              </p>
            </article>
          ))}
        </div>
        <div className="viper-system__maxim mt-8">
          <p className="font-display text-lg uppercase leading-relaxed tracking-[0.08em] text-primary sm:text-2xl">
            Si el ataque es recto, la respuesta se vuelve circular.
            <br />
            Si es circular, la respuesta se vuelve recta.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            La práctica prioriza el control, el criterio y el cuidado de las
            personas, con enseñanza progresiva y supervisión.
          </p>
        </div>
      </div>
    </section>
  );
}

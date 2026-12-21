import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { HistoryTimeline } from "@/components/countries/HistoryTimeline";
import { countryTimelines, generalHistory } from "@/data/countryTimelines";
import { paises } from "@/data/home";
import type { PlaceId } from "@/data/worldPlaces";

const homePlace: Record<string, PlaceId> = { general: "seoul", co: "bogota", kr: "seoul", mx: "mexicoCity", us: "washington", de: "germany" };

const countryOrder = ["co", "kr", "mx", "us", "de"];
const featuredCountries = countryOrder
  .map((id) => paises.find((country) => country.id === id))
  .filter((country) => country !== undefined);

type TabId = "general" | (typeof countryOrder)[number];

const tabs: { id: TabId; label: string; badge: string; colors: [string, string, string] }[] = [
  { id: "general", label: generalHistory.title, badge: "道", colors: ["#ffffff", "#cd2e3a", "#0047a0"] },
  ...featuredCountries.map((country) => ({
    id: country.id,
    label: country.nombre,
    badge: country.bandera,
    colors: country.colores,
  })),
];

function flagStyle(colors: [string, string, string]) {
  return { "--flag-a": colors[0], "--flag-b": colors[1], "--flag-c": colors[2] } as CSSProperties;
}

export function HomeCountriesSection() {
  const [selected, setSelected] = useState<TabId>("co");
  const tab = tabs.find((item) => item.id === selected)!;
  const country = featuredCountries.find((item) => item.id === selected);

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const lastIndex = tabs.length - 1;
    let nextIndex = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = index === lastIndex ? 0 : index + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = index === 0 ? lastIndex : index - 1;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = lastIndex;
    else return;
    event.preventDefault();
    setSelected(tabs[nextIndex]!.id);
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
  }

  return (
    <section className="relative isolate overflow-hidden border-y border-border bg-card/40" data-home-scene="world">
      <div className="relative mx-auto max-w-[90rem] px-6 py-16 sm:px-8 sm:py-24 lg:px-10">
        <p className="eyebrow">08 — Colombia y el mundo</p>
        <h2 className="mt-3 text-4xl uppercase">El Taekwondo en el mundo</h2>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          Selecciona un país y recorre en una línea de tiempo cómo llegó y se estableció el Taekwondo, o mira la historia
          general desde los antiguos reinos de Corea.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div
            role="tablist"
            aria-label="Historia del Taekwondo por país"
            className="flex flex-wrap gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {tabs.map((item, index) => (
              <button
                key={item.id}
                onClick={() => setSelected(item.id)}
                onKeyDown={(event) => navigateTabs(event, index)}
                id={`country-tab-${item.id}`}
                role="tab"
                aria-selected={selected === item.id}
                aria-controls={`country-panel-${item.id}`}
                tabIndex={selected === item.id ? 0 : -1}
                style={flagStyle(item.colors)}
                className={`country-tab grid min-w-36 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border px-4 py-3 text-left font-display text-sm uppercase transition-all duration-300 lg:min-w-0 ${
                  item.id === "general" ? "country-tab--general" : ""
                } ${
                  selected === item.id
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}
              >
                <span className="text-xl" lang={item.id === "general" ? "ko" : undefined}>
                  {item.badge}
                </span>
                <span className="min-w-0 truncate">{item.label}</span>
              </button>
            ))}
          </div>

          <article
            data-card
            key={selected}
            id={`country-panel-${selected}`}
            role="tabpanel"
            aria-labelledby={`country-tab-${selected}`}
            className="country-panel reveal relative overflow-hidden border border-border bg-background p-6 sm:p-8"
            style={flagStyle(tab.colors)}
          >
            <div className="country-panel__flag" aria-hidden="true" />
            <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <span className="text-4xl" lang={country ? undefined : "ko"}>
                  {tab.badge}
                </span>
                <h3 className="min-w-0 text-3xl uppercase">{tab.label}</h3>
              </div>
              <span className="font-display text-primary" lang={country ? undefined : "ko"}>
                {country ? `desde ${country.desde}` : generalHistory.hangul}
              </span>
            </div>
            <p className="relative mt-6 text-muted-foreground">{country ? country.historia : generalHistory.summary}</p>
            {country && (
              <div className="relative mt-8 grid gap-px bg-border sm:grid-cols-3">
                {[
                  ["Legado", country.legado],
                  ["Enfoque", country.enfoque],
                  ["Referencia", country.figura],
                ].map(([title, description]) => (
                  <div key={title} className="bg-background p-4">
                    <span className="eyebrow">{title}</span>
                    <p className="mt-2 text-xs text-muted-foreground">{description}</p>
                  </div>
                ))}
              </div>
            )}
            <HistoryTimeline
              events={country ? (countryTimelines[country.id] ?? []) : generalHistory.events}
              label={tab.label}
              home={homePlace[selected] ?? "seoul"}
            />
          </article>
        </div>
      </div>
    </section>
  );
}

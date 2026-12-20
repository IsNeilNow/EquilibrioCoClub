import { ScanLine } from "lucide-react";
import type { ITechniqueVisualProps } from "@/interfaces/ITaekwondo";
import { cn } from "@/lib/utils";
import { VocabularyIcon } from "./VocabularyIcon";

type VocabularyMotion =
  | "kick"
  | "block"
  | "strike"
  | "stance"
  | "bow"
  | "turn"
  | "ready"
  | "stop"
  | "reset"
  | "rest"
  | "continue"
  | "count";

function motionFor(label: string, category?: string): VocabularyMotion {
  const value = `${label} ${category ?? ""}`.toLowerCase();
  if (/conteo|nativo|sino-coreano|número/.test(value)) return "count";
  if (/charyeot|kyeong|saludo|respeto/.test(value)) return "bow";
  if (/junbi|preparado|sijak|comenzar/.test(value)) return "ready";
  if (/geuman|kalyeo|alto|terminar/.test(value)) return "stop";
  if (/baro|volver|inicial/.test(value)) return "reset";
  if (/swieo|descanso/.test(value)) return "rest";
  if (/kyesok|continuar/.test(value)) return "continue";
  if (/dora|girar/.test(value)) return "turn";
  if (/chagi|patada/.test(value)) return "kick";
  if (/makki|defensa/.test(value)) return "block";
  if (/jireugi|chigi|golpe/.test(value)) return "strike";
  if (/seogi|posición/.test(value)) return "stance";
  return "ready";
}

export function TechniqueVisual({
  label,
  compact = false,
  category,
  technique,
}: ITechniqueVisualProps) {
  const motion = motionFor(label, category);
  const techniqueId = technique ?? label.toLowerCase().replaceAll(" ", "-");

  return (
    <div
      className={cn(
        "technique-visual relative isolate overflow-hidden border border-border bg-muted/40",
        compact ? "h-28 w-full" : "technique-visual--large w-full",
      )}
      role="img"
      aria-label={
        compact
          ? `Símbolo ilustrado de ${label}. Abre la ficha para consultar la técnica.`
          : `Icono de ${label}`
      }
      data-motion={motion}
      data-technique={techniqueId}
    >
      <div className="technique-visual__symbol" aria-hidden="true">
        <VocabularyIcon slug={techniqueId} />
      </div>
      {!compact && (
        <>
          <span className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5 font-display text-[10px] uppercase text-muted-foreground">
            <ScanLine className="h-3 w-3 text-primary" aria-hidden /> Qué significa
          </span>
          <span className="pointer-events-none absolute bottom-3 right-3 z-10 max-w-[70%] truncate font-display text-[10px] uppercase text-muted-foreground">
            {label}
          </span>
        </>
      )}
    </div>
  );
}

import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  Globe,
  Landmark,
  ListOrdered,
  Medal,
  Pause,
  Plane,
  Play,
  ScrollText,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { TimelineEvent, TimelineKind } from "@/data/countryTimelines";
import { worldPlaces, type PlaceId } from "@/data/worldPlaces";
import "@/styles/global/history-timeline.css";

const TimelineGlobe = lazy(() => import("./TimelineGlobe"));

const stepDuration = 3600;

const kindIcons: Record<TimelineKind, LucideIcon> = {
  origin: ScrollText,
  school: Landmark,
  arrival: Plane,
  federation: Flag,
  sport: Trophy,
  medal: Medal,
  world: Globe,
};

const kindLabels: Record<TimelineKind, string> = {
  origin: "Raíces",
  school: "Escuela",
  arrival: "Llegada",
  federation: "Organización",
  sport: "Deporte",
  medal: "Medalla",
  world: "Mundo",
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function HistoryTimeline({
  events,
  label,
  home,
}: {
  events: TimelineEvent[];
  label: string;
  home: PlaceId;
}) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const last = events.length - 1;
  const current = events[Math.min(active, last)];

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setPlaying(true);
          observer.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (active >= last) setPlaying(false);
      else setActive(active + 1);
    }, stepDuration);
    return () => window.clearTimeout(timer);
  }, [playing, active, last]);

  useEffect(() => {
    const track = trackRef.current;
    const item = track?.children[active] as HTMLElement | undefined;
    if (!track || !item) return;
    track.scrollTo({
      left: item.offsetLeft - track.clientWidth / 2 + item.clientWidth / 2,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [active, reducedMotion]);

  const select = (index: number) => {
    setPlaying(false);
    setActive(Math.max(0, Math.min(last, index)));
  };

  const togglePlay = () => {
    if (!playing && active >= last) setActive(0);
    setPlaying(!playing);
  };

  const focus = useMemo(
    () => ({
      places: current?.places ?? (current?.routes ? [] : [home]),
      routes: current?.routes ?? [],
    }),
    [current, home],
  );

  if (!current) return null;
  const Icon = kindIcons[current.kind];

  return (
    <div
      ref={rootRef}
      className="history-timeline"
      style={
        {
          "--timeline-progress": last ? active / last : 1,
          "--step-duration": `${stepDuration}ms`,
        } as CSSProperties
      }
    >
      <div className="history-timeline__hero">
        <div
          className="history-timeline__stage"
          key={active}
          aria-live="polite"
        >
          <span className="history-timeline__seal" aria-hidden="true">
            <Icon />
          </span>
          <div className="history-timeline__copy">
            <span className="history-timeline__kind">
              {kindLabels[current.kind]} · {active + 1}/{events.length}
            </span>
            <span className="history-timeline__year">{current.year}</span>
            <h4>{current.title}</h4>
            <p>{current.text}</p>
          </div>
          {playing && (
            <span className="history-timeline__timer" aria-hidden="true" />
          )}
        </div>
        <div className="history-timeline__map">
          <Suspense fallback={<div className="timeline-globe" />}>
            <TimelineGlobe focus={focus} />
          </Suspense>
          <span className="history-timeline__places">
            {[...new Set([...focus.places, ...focus.routes.flat()])]
              .map((id) => worldPlaces[id].label)
              .join(" · ")}
          </span>
        </div>
      </div>

      <ol
        ref={trackRef}
        className="history-timeline__track"
        aria-label={`Línea de tiempo: ${label}`}
      >
        {events.map((event, index) => {
          const EventIcon = kindIcons[event.kind];
          return (
            <li key={`${event.year}-${event.title}`}>
              <button
                type="button"
                onClick={() => select(index)}
                aria-current={index === active ? "step" : undefined}
                data-state={
                  index < active
                    ? "past"
                    : index === active
                      ? "active"
                      : "future"
                }
              >
                <span className="history-timeline__dot" aria-hidden="true">
                  <EventIcon />
                </span>
                <span className="history-timeline__label">
                  <strong>{event.year}</strong>
                  {event.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="history-timeline__controls">
        <button
          type="button"
          onClick={() => select(active - 1)}
          disabled={active === 0}
          aria-label="Anterior"
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className="history-timeline__play"
          onClick={togglePlay}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing
            ? "Pausar"
            : active >= last
              ? "Repetir historia"
              : "Reproducir historia"}
        </button>
        <button
          type="button"
          onClick={() => select(active + 1)}
          disabled={active === last}
          aria-label="Siguiente"
        >
          <ChevronRight aria-hidden="true" />
        </button>
        <button
          type="button"
          className="history-timeline__all"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
        >
          <ListOrdered aria-hidden="true" />
          {expanded ? "Ocultar historia completa" : "Ver historia completa"}
        </button>
      </div>

      {expanded && (
        <ol className="history-timeline__full">
          {events.map((event, index) => {
            const EventIcon = kindIcons[event.kind];
            return (
              <li
                key={`${event.year}-${event.title}`}
                style={{ "--item-index": index } as CSSProperties}
              >
                <span className="history-timeline__dot" aria-hidden="true">
                  <EventIcon />
                </span>
                <div>
                  <strong>
                    {event.year} · {event.title}
                  </strong>
                  <p>{event.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

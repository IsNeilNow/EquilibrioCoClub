import { lazy, Suspense, useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { clampPaddle, steerCobra, type ArcadeSession, type Direction } from "./arcadeModel";

const ArcadeStage = lazy(() => import("./ArcadeStage"));

const keyDirections: Record<string, Direction> = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
};

const dpadButtons: { direction: Direction; label: string; Icon: typeof ArrowUp }[] = [
  { direction: "up", label: "Arriba", Icon: ArrowUp },
  { direction: "left", label: "Izquierda", Icon: ArrowLeft },
  { direction: "down", label: "Abajo", Icon: ArrowDown },
  { direction: "right", label: "Derecha", Icon: ArrowRight },
];

export type ArcadeReport = {
  onScore: (score: number) => void;
  onLevel: (level: number) => void;
  onLives: (lives: number) => void;
  onRival: (score: number) => void;
  onFinish: (score: number) => void;
};

type ArcadeBoardProps = ArcadeReport & {
  session: ArcadeSession;
  label: string;
  playing: boolean;
  paused: boolean;
  onStart: () => void;
  onPause: () => void;
};

export function ArcadeBoard({ session, label, playing, paused, onStart, onPause, ...report }: ArcadeBoardProps) {
  const sessionRef = useRef(session);
  const runningRef = useRef(playing && !paused);
  const reportRef = useRef(report);
  const pauseRef = useRef(onPause);
  const reported = useRef({ score: session.score, level: session.level, lives: session.lives, rival: session.rival });
  sessionRef.current = session;
  runningRef.current = playing && !paused;
  reportRef.current = report;
  pauseRef.current = onPause;

  useEffect(() => {
    reported.current = { score: session.score, level: session.level, lives: session.lives, rival: session.rival };
  }, [session]);

  const onFrame = (finished: boolean) => {
    const state = sessionRef.current;
    const last = reported.current;
    const callbacks = reportRef.current;
    if (last.score !== state.score) callbacks.onScore((last.score = state.score));
    if (last.level !== state.level) callbacks.onLevel((last.level = state.level));
    if (last.lives !== state.lives) callbacks.onLives((last.lives = state.lives));
    if (last.rival !== state.rival) callbacks.onRival((last.rival = state.rival));
    if (finished && !state.ended) {
      state.ended = true;
      state.paused = false;
      callbacks.onFinish(state.score);
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const state = sessionRef.current;
      const direction = keyDirections[event.key];
      if (direction) {
        if (state.game === "cobra") steerCobra(state, direction);
        else if (state.game === "balance" && (direction === "up" || direction === "down")) {
          state.paddleX += direction === "up" ? -38 : 38;
        } else if (state.game === "flower" && (direction === "left" || direction === "right")) {
          state.paddleX += direction === "left" ? -38 : 38;
        } else return;
        event.preventDefault();
        clampPaddle(state);
      }
      if ((event.key === " " || event.key === "p" || event.key === "P") && state.game !== "cobra") {
        event.preventDefault();
        pauseRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleOverlayKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onStart();
    }
  };

  return (
    <div className="arcade-board-wrap" role="img" aria-label={`Área de juego: ${label}`}>
      <Suspense fallback={<div className="arcade-board arcade-board--loading" />}>
        <ArcadeStage key={session.game} sessionRef={sessionRef} runningRef={runningRef} onFrame={onFrame} />
      </Suspense>
      {session.game === "cobra" && (
        <div className="arcade-dpad" aria-label="Controles de dirección">
          {dpadButtons.map(({ direction, label: buttonLabel, Icon }) => (
            <button key={direction} onClick={() => steerCobra(sessionRef.current, direction)} aria-label={buttonLabel}>
              <Icon />
            </button>
          ))}
        </div>
      )}
      {(!playing || paused) && (
        <div
          className="arcade-board-overlay"
          role="button"
          tabIndex={0}
          aria-label={
            paused ? "Toca para continuar la partida" : session.ended ? "Toca para jugar otra vez" : "Toca para comenzar la partida"
          }
          onClick={onStart}
          onKeyDown={handleOverlayKeyDown}
        >
          <span className="arcade-board-overlay__seal" lang="ko">
            {paused ? "잠시만" : session.ended ? "수고했어요" : "준비"}
          </span>
          <span className="arcade-board-overlay__prompt">
            {paused ? "Toca para continuar" : session.ended ? "Toca para volver a jugar" : "Toca la pista para comenzar"}
          </span>
        </div>
      )}
    </div>
  );
}

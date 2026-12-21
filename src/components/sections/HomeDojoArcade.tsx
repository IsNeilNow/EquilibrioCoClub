import { SymbolEmblem } from "@/components/taekwondo/SymbolEmblem";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Pause, X } from "lucide-react";
import { ArcadeBoard } from "@/components/arcade/ArcadeBoard";
import { createSession, initialBest, readBestScores, type ArcadeSession, type GameId } from "@/components/arcade/arcadeModel";
import "@/styles/global/home-dojo-arcade.css";

const storageKey = "equilibrio_arcade_records_v1";

const games: {
  id: GameId;
  name: string;
  korean: string;
  subtitle: string;
  description: string;
  accent: string;
}[] = [
  {
    id: "cobra",
    name: "La cobra",
    korean: "용기 · YONG-GI",
    subtitle: "Serpiente de dojang",
    description:
      "Guía la cobra por el tatami y reúne equipo de entrenamiento. Cada pieza acelera el desafío.",
    accent: "copper",
  },
  {
    id: "flower",
    name: "La flor",
    korean: "평화 · PYEONG-HWA",
    subtitle: "Rompebloques",
    description:
      "Rompe los bloques de práctica, conserva tus vidas y avanza por niveles cada vez más exigentes.",
    accent: "flower",
  },
  {
    id: "balance",
    name: "Yin-yang",
    korean: "균형 · GYUN-HYEONG",
    subtitle: "Duelo de equilibrio",
    description:
      "Mueve la paleta para devolver el símbolo al centro. El primero en llegar a siete gana el duelo.",
    accent: "balance",
  },
];

const emblemas = { cobra: "cobra", flower: "rosa", balance: "taegeuk" } as const;

function Emblem({ game }: { game: GameId }) {
  return <SymbolEmblem kind={emblemas[game]} />;
}

export function HomeDojoArcade() {
  const [selected, setSelected] = useState<GameId | null>(null);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [rivalScore, setRivalScore] = useState(0);
  const [bestScores, setBestScores] = useState(initialBest);
  const bestScoresRef = useRef(initialBest);
  const [storageMessage, setStorageMessage] = useState("");
  const [paused, setPaused] = useState(false);
  const [session, setSession] = useState<ArcadeSession | null>(null);
  const sessionRef = useRef<ArcadeSession | null>(null);

  useEffect(() => {
    try {
      const loadedScores = readBestScores(window.localStorage.getItem(storageKey));
      if (loadedScores) {
        bestScoresRef.current = loadedScores;
        setBestScores(loadedScores);
      }
    } catch {
      setStorageMessage("No se pudieron leer los récords guardados en este navegador.");
    }
  }, []);

  const saveBestScore = useCallback((game: GameId, result: number) => {
    const current = bestScoresRef.current;
    if (result <= current[game]) return;
    const next = { ...current, [game]: result };
    bestScoresRef.current = next;
    setBestScores(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setStorageMessage("No se pudo guardar el récord en este navegador.");
    }
  }, []);

  const chooseGame = (game: GameId) => {
    const next = createSession(game);
    sessionRef.current = next;
    setSession(next);
    setSelected(game);
    setScore(0);
    setLevel(1);
    setLives(next.lives);
    setRivalScore(0);
    setPaused(false);
    setPlaying(false);
  };

  const startGame = () => {
    const game = selected;
    if (!game) return;
    const next = createSession(game);
    sessionRef.current = next;
    setSession(next);
    setScore(0);
    setLevel(1);
    setLives(next.lives);
    setRivalScore(0);
    setPaused(false);
    setPlaying(true);
  };

  const finishGame = useCallback(
    (result: number) => {
      setPlaying(false);
      setPaused(false);
      setSession((current) => {
        if (!current) return current;
        const ended = { ...current, ended: true, paused: false };
        sessionRef.current = ended;
        return ended;
      });
      if (selected) saveBestScore(selected, result);
    },
    [saveBestScore, selected],
  );

  const closeGame = () => {
    setSelected(null);
    setPlaying(false);
    setPaused(false);
    setSession(null);
  };

  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeGame();
    };
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [selected]);

  const togglePause = () => {
    if (!session || session.ended) return;
    const nextPaused = !paused;
    session.paused = nextPaused;
    setPaused(nextPaused);
  };

  const handleGameSurfaceAction = () => {
    if (paused) togglePause();
    else if (!playing || session?.ended) startGame();
  };

  const selectedGame = games.find((game) => game.id === selected);
  const activeSession = session;

  return (
    <section
      id="juegos-dojang"
      className="home-arcade relative isolate overflow-hidden border-y border-border"
      data-home-scene="dojo"
    >
      <div className="home-arcade__brush" aria-hidden="true" />
      <div className="home-arcade__seal" aria-hidden="true">道</div>
      <div className="relative z-10 mx-auto max-w-[90rem] px-6 py-16 sm:px-8 sm:py-24 lg:px-10">
        <header className="home-arcade__heading">
          <p className="eyebrow">Dojo abierto · Una pausa en el camino</p>
          <span className="home-arcade__hangul" lang="ko">정신 · 도전 · 균형</span>
          <h2 className="uppercase">
            Entrena la mente.
            <br />
            <span>Juega el camino.</span>
          </h2>
          <p>
            La cobra representa el arma de Equilibrio; la flor honra la fuerza
            de todas las mujeres; el yin-yang nos recuerda vivir en balance.
            Elige un símbolo y pon a prueba tu espíritu marcial.
          </p>
        </header>

        <div className="home-arcade__games" aria-label="Elige un minijuego">
          {games.map((game, index) => (
            <button
              key={game.id}
              type="button"
              className={`arcade-card arcade-card--${game.accent}`}
              onClick={() => chooseGame(game.id)}
            >
              <span className="arcade-card__number">0{index + 1}</span>
              <span className="arcade-card__emblem"><Emblem game={game.id} /></span>
              <span className="arcade-card__copy">
                <span className="arcade-card__korean" lang="ko">{game.korean}</span>
                <span className="arcade-card__name">{game.name}</span>
                <span className="arcade-card__subtitle">{game.subtitle}</span>
                <span className="arcade-card__description">{game.description}</span>
              </span>
              <span className="arcade-card__record">
                <span>Récord local</span>
                <strong>{bestScores[game.id]} pts</strong>
              </span>
              <span className="arcade-card__action">
                Abrir juego <span aria-hidden="true">↗</span>
              </span>
            </button>
          ))}
        </div>
        {storageMessage && !selected && (
          <p className="arcade-storage-message" role="status">{storageMessage}</p>
        )}
        <footer className="home-arcade__footer">
          <span>수련은 계속된다 · La práctica continúa</span>
          <span>Los récords se guardan solo en tu dispositivo</span>
        </footer>
      </div>
      {selected && selectedGame && activeSession && createPortal(
        <div
          className="arcade-modal"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeGame();
          }}
        >
          <section
            className={`arcade-console arcade-console--${selectedGame.accent}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="arcade-dialog-title"
          >
            <div className="arcade-console__top">
              <span className="arcade-console__korean" lang="ko">{selectedGame.korean}</span>
              <button className="arcade-console__close" onClick={closeGame} aria-label="Cerrar juego">
                <X aria-hidden="true" />
              </button>
            </div>
            <div className="arcade-console__layout">
              <div className="arcade-console__stage">
                <div className="arcade-console__game-heading">
                  <div>
                    <p className="eyebrow">Dojang · sala de práctica</p>
                    <h3 id="arcade-dialog-title">
                      {selectedGame.name}<span> / {selectedGame.subtitle}</span>
                    </h3>
                  </div>
                  <span className="arcade-console__live">
                    <i aria-hidden="true" />
                    {playing ? (paused ? "En pausa" : "En juego") : session.ended ? "Partida terminada" : "Listo para jugar"}
                  </span>
                </div>
                <aside className={`arcade-scorecard arcade-scorecard--${selected}`} aria-label="Estadísticas de la partida">
                  <div className="arcade-scorecard__item">
                    <span>{selected === "balance" ? "Tu marcador" : "Puntos"}</span>
                    <strong>{score}{selected === "balance" && <small> / 7</small>}</strong>
                  </div>
                  {selected !== "balance" && (
                    <div className="arcade-scorecard__item">
                      <span>{selected === "cobra" ? "Do" : "Nivel"}</span>
                      <strong>{level.toString().padStart(2, "0")}</strong>
                    </div>
                  )}
                  {selected === "flower" && (
                    <div className="arcade-scorecard__item">
                      <span>Vidas</span>
                      <strong className="arcade-scorecard__lives">
                        {"● ".repeat(lives)}
                        <span>{"● ".repeat(Math.max(0, 3 - lives))}</span>
                      </strong>
                    </div>
                  )}
                  {selected === "balance" && (
                    <div className="arcade-scorecard__item">
                      <span>CPU</span>
                      <strong>{rivalScore}<small> / 7</small></strong>
                    </div>
                  )}
                  <div className="arcade-scorecard__record">
                    <span>Récord personal</span>
                    <strong>{bestScores[selected]} <small>pts</small></strong>
                    <span className="arcade-scorecard__saved">Guardado en este dispositivo</span>
                  </div>
                </aside>
                <ArcadeBoard
                  session={activeSession}
                  label={selectedGame.name}
                  playing={playing}
                  paused={paused}
                  onScore={setScore}
                  onLevel={setLevel}
                  onLives={setLives}
                  onRival={setRivalScore}
                  onFinish={finishGame}
                  onStart={handleGameSurfaceAction}
                  onPause={togglePause}
                />
                <div className="arcade-console__controls">
                  <p>
                    {selected === "cobra"
                      ? "Flechas o WASD · gira antes del límite y reúne equipo"
                      : selected === "flower"
                        ? "Mueve con el puntero o ← → · espacio para pausar"
                        : `Puntero o ↑ ↓ · rival nivel ${level.toString().padStart(2, "0")}`}
                  </p>
                  <div className="arcade-console__buttons">
                    {playing && (
                      <button
                        className="arcade-icon-button"
                        onClick={togglePause}
                        aria-label={paused ? "Continuar" : "Pausar"}
                        title={paused ? "Continuar" : "Pausar"}
                      >
                        <Pause aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
            {storageMessage && <p className="arcade-storage-message" role="status">{storageMessage}</p>}
          </section>
        </div>,
        document.body,
      )}
    </section>
  );
}

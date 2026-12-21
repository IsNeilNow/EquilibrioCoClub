export type GameId = "cobra" | "flower" | "balance";
export type Direction = "up" | "down" | "left" | "right";
export type BestScores = Record<GameId, number>;
export type FoodKind = "dobok" | "glove" | "helmet" | "target";
export type Brick = { x: number; y: number; alive: boolean; hue: number };
export type Cell = { x: number; y: number };
export type Burst = { x: number; y: number; born: number; hue: number; kind: "food" | "brick" | "point" | "miss" };

export type ArcadeSession = {
  game: GameId;
  snake: Cell[];
  previousSnake: Cell[];
  direction: Direction;
  nextDirection: Direction;
  food: Cell;
  foodKind: FoodKind;
  ball: { x: number; y: number; vx: number; vy: number };
  paddleX: number;
  rivalPaddleY: number;
  bricks: Brick[];
  bursts: Burst[];
  lives: number;
  player: number;
  rival: number;
  score: number;
  level: number;
  elapsed: number;
  stepProgress: number;
  clock: number;
  rally: number;
  paused: boolean;
  ended: boolean;
};

export const oppositeDirections: Record<Direction, Direction> = { up: "down", down: "up", left: "right", right: "left" };
export const boardWidth = 720;
export const boardHeight = 450;
export const snakeColumns = 30;
export const snakeRows = 16;
export const snakeCell = 22;
export const brickWidth = 52;
export const brickHeight = 15;
export const worldScale = 1 / 40;
export const initialBest: BestScores = { cobra: 0, flower: 0, balance: 0 };
export const gameIds: GameId[] = ["cobra", "flower", "balance"];

const foodKinds: FoodKind[] = ["dobok", "glove", "helmet", "target"];
const snakeOffsetX = (boardWidth - snakeColumns * snakeCell) / 2;
const snakeOffsetY = (boardHeight - snakeRows * snakeCell) / 2;

export function toWorldX(x: number) {
  return (x - boardWidth / 2) * worldScale;
}

export function toWorldZ(y: number) {
  return (y - boardHeight / 2) * worldScale;
}

export function cellCenter(cell: Cell) {
  return { x: snakeOffsetX + cell.x * snakeCell + snakeCell / 2, y: snakeOffsetY + cell.y * snakeCell + snakeCell / 2 };
}

export function snakeInterval(level: number) {
  return Math.max(88, 170 - (level - 1) * 9);
}

export function makeBricks(level: number): Brick[] {
  const rows = Math.min(3 + level, 7);
  const columns = 10;
  const gap = 7;
  const offsetX = (boardWidth - columns * brickWidth - (columns - 1) * gap) / 2;
  return Array.from({ length: rows * columns }, (_, index) => ({
    x: offsetX + (index % columns) * (brickWidth + gap),
    y: 74 + Math.floor(index / columns) * 24,
    alive: true,
    hue: (index % columns) * 8 + 8,
  }));
}

export function createSession(game: GameId): ArcadeSession {
  const start = { x: Math.floor(snakeColumns / 2), y: Math.floor(snakeRows / 2) };
  const snake = [start, { x: start.x - 1, y: start.y }, { x: start.x - 2, y: start.y }];
  return {
    game,
    snake,
    previousSnake: snake.map((part) => ({ ...part })),
    direction: "right",
    nextDirection: "right",
    food: { x: start.x + 4, y: start.y },
    foodKind: "dobok",
    ball:
      game === "balance"
        ? { x: boardWidth / 2, y: boardHeight / 2, vx: -210, vy: 150 }
        : { x: boardWidth / 2, y: boardHeight - 90, vx: 190, vy: -235 },
    paddleX: game === "balance" ? boardHeight / 2 : boardWidth / 2,
    rivalPaddleY: boardHeight / 2,
    bricks: makeBricks(1),
    bursts: [],
    lives: 3,
    player: 0,
    rival: 0,
    score: 0,
    level: 1,
    elapsed: 0,
    stepProgress: 1,
    clock: 0,
    rally: 0,
    paused: false,
    ended: false,
  };
}

function randomFood(snake: Cell[]) {
  const emptyCells = Array.from({ length: snakeColumns * snakeRows }, (_, index) => ({
    x: index % snakeColumns,
    y: Math.floor(index / snakeColumns),
  })).filter((cell) => !snake.some((part) => part.x === cell.x && part.y === cell.y));
  return emptyCells.length ? emptyCells[Math.floor(Math.random() * emptyCells.length)]! : null;
}

function addBurst(state: ArcadeSession, burst: Omit<Burst, "born">) {
  state.bursts.push({ ...burst, born: state.clock });
  if (state.bursts.length > 24) state.bursts.shift();
}

export function steerCobra(state: ArcadeSession, direction: Direction) {
  if (
    state.game === "cobra" &&
    oppositeDirections[state.direction] !== direction &&
    oppositeDirections[state.nextDirection] !== direction
  ) {
    state.nextDirection = direction;
  }
}

function stepSnake(state: ArcadeSession): boolean {
  if (oppositeDirections[state.direction] !== state.nextDirection) state.direction = state.nextDirection;
  const head = { ...state.snake[0]! };
  if (state.direction === "up") head.y -= 1;
  if (state.direction === "down") head.y += 1;
  if (state.direction === "left") head.x -= 1;
  if (state.direction === "right") head.x += 1;
  const eating = head.x === state.food.x && head.y === state.food.y;
  const collisionBody = eating ? state.snake : state.snake.slice(0, -1);
  if (
    head.x < 0 ||
    head.x >= snakeColumns ||
    head.y < 0 ||
    head.y >= snakeRows ||
    collisionBody.some((part) => part.x === head.x && part.y === head.y)
  ) {
    return true;
  }
  state.previousSnake = state.snake.map((part) => ({ ...part }));
  state.snake.unshift(head);
  if (eating) {
    state.previousSnake.push({ ...state.previousSnake.at(-1)! });
    state.score += 10;
    const center = cellCenter(head);
    addBurst(state, { x: center.x, y: center.y, hue: 20, kind: "food" });
    const nextFood = randomFood(state.snake);
    if (!nextFood) return true;
    state.food = nextFood;
    state.foodKind = foodKinds[Math.floor(Math.random() * foodKinds.length)]!;
    if (state.score % 50 === 0) state.level += 1;
  } else {
    state.snake.pop();
  }
  return false;
}

export function updateCobra(state: ArcadeSession, delta: number): boolean {
  state.elapsed += delta;
  const interval = snakeInterval(state.level) / 1000;
  state.stepProgress = Math.min(1, state.elapsed / interval);
  if (state.elapsed < interval) return false;
  state.elapsed = 0;
  state.stepProgress = 0;
  return stepSnake(state);
}

export function updateBreaker(state: ArcadeSession, delta: number): boolean {
  const speed = 1 + (state.level - 1) * 0.14;
  state.ball.x += state.ball.vx * speed * delta;
  state.ball.y += state.ball.vy * speed * delta;
  if (state.ball.x < 9 || state.ball.x > boardWidth - 9) {
    state.ball.vx *= -1;
    state.ball.x = Math.max(9, Math.min(boardWidth - 9, state.ball.x));
  }
  if (state.ball.y < 9) state.ball.vy = Math.abs(state.ball.vy);
  if (
    state.ball.vy > 0 &&
    state.ball.y + 7 >= boardHeight - 39 &&
    state.ball.y < boardHeight - 25 &&
    Math.abs(state.ball.x - state.paddleX) < 55
  ) {
    const hit = (state.ball.x - state.paddleX) / 52;
    state.ball.y = boardHeight - 42;
    state.ball.vx = hit * Math.min(410, 255 + state.level * 14);
    state.ball.vy = -Math.min(430, Math.max(210, Math.abs(state.ball.vy) * (1 + state.level * 0.012)));
  }
  for (const brick of state.bricks) {
    if (
      brick.alive &&
      state.ball.x >= brick.x - 7 &&
      state.ball.x <= brick.x + brickWidth + 7 &&
      state.ball.y >= brick.y - 7 &&
      state.ball.y <= brick.y + brickHeight + 7
    ) {
      brick.alive = false;
      state.ball.vy *= -1;
      state.score += 10;
      addBurst(state, { x: brick.x + brickWidth / 2, y: brick.y + brickHeight / 2, hue: brick.hue, kind: "brick" });
      break;
    }
  }
  if (state.bricks.every((brick) => !brick.alive)) {
    state.level += 1;
    state.bricks = makeBricks(state.level);
    state.paddleX = boardWidth / 2;
    state.ball = {
      x: boardWidth / 2,
      y: boardHeight - 90,
      vx: 185 + Math.min(100, state.level * 10),
      vy: -(235 + Math.min(110, state.level * 12)),
    };
  }
  if (state.ball.y > boardHeight + 10) {
    addBurst(state, { x: state.ball.x, y: boardHeight - 20, hue: 0, kind: "miss" });
    state.lives -= 1;
    if (state.lives <= 0) return true;
    state.ball = { x: boardWidth / 2, y: boardHeight - 90, vx: 190 * (Math.random() > 0.5 ? 1 : -1), vy: -235 };
  }
  return false;
}

export function updateBalance(state: ArcadeSession, delta: number): boolean {
  state.elapsed += delta;
  const difficulty = Math.min(8, state.player * 0.65 + state.elapsed / 38);
  const ballPace = Math.min(1.42, 1 + state.elapsed * 0.00065 + state.player * 0.025);
  state.ball.x += state.ball.vx * ballPace * delta;
  state.ball.y += state.ball.vy * ballPace * delta;
  if (state.ball.y < 17 || state.ball.y > boardHeight - 17) {
    state.ball.vy *= -1;
    state.ball.y = Math.max(17, Math.min(boardHeight - 17, state.ball.y));
  }
  if (state.ball.vx < 0 && state.ball.x < 43 && state.ball.x > 23 && Math.abs(state.ball.y - state.paddleX) < 53) {
    state.ball.x = 43;
    state.ball.vx = Math.min(390, Math.abs(state.ball.vx) * 1.045);
    state.ball.vy += ((state.ball.y - state.paddleX) / 53) * 95;
    state.rally += 1;
  }
  let rivalTarget: number;
  if (state.ball.vx > 0) {
    const timeToPaddle = Math.max(0, (boardWidth - 40 - state.ball.x) / (state.ball.vx * ballPace));
    const projectedY = state.ball.y + state.ball.vy * timeToPaddle;
    const arenaHeight = boardHeight - 34;
    const foldedY =
      arenaHeight - Math.abs(((((projectedY - 17) % (arenaHeight * 2)) + arenaHeight * 2) % (arenaHeight * 2)) - arenaHeight);
    rivalTarget = foldedY + 17;
  } else {
    rivalTarget = boardHeight / 2 + (state.ball.y - boardHeight / 2) * 0.14;
  }
  rivalTarget += Math.sin(state.elapsed * (2.2 + difficulty * 0.15)) * Math.max(13, 48 - difficulty * 4.2);
  rivalTarget = Math.max(52, Math.min(boardHeight - 52, rivalTarget));
  const cpuSpeed = Math.min(335, 150 + difficulty * 23);
  state.rivalPaddleY += Math.max(-cpuSpeed * delta, Math.min(cpuSpeed * delta, rivalTarget - state.rivalPaddleY));
  if (
    state.ball.vx > 0 &&
    state.ball.x > boardWidth - 48 &&
    state.ball.x < boardWidth - 24 &&
    Math.abs(state.ball.y - state.rivalPaddleY) < 53
  ) {
    state.ball.x = boardWidth - 48;
    state.ball.vx = -Math.min(390, Math.abs(state.ball.vx) * 1.045);
    state.ball.vy += ((state.ball.y - state.rivalPaddleY) / 53) * 105;
    state.rally += 1;
  }
  if (state.ball.x < 0) {
    addBurst(state, { x: 10, y: state.ball.y, hue: 210, kind: "point" });
    state.rival += 1;
    state.ball = { x: boardWidth / 2, y: boardHeight / 2, vx: 205, vy: state.rival % 2 === 0 ? 150 : -150 };
  } else if (state.ball.x > boardWidth) {
    addBurst(state, { x: boardWidth - 10, y: state.ball.y, hue: 0, kind: "point" });
    state.player += 1;
    state.score = state.player;
    state.ball = { x: boardWidth / 2, y: boardHeight / 2, vx: -205, vy: state.player % 2 === 0 ? -150 : 150 };
  }
  state.level = Math.max(state.level, Math.min(10, Math.floor(difficulty) + 1));
  return state.player >= 7 || state.rival >= 7;
}

export function updateSession(state: ArcadeSession, delta: number): boolean {
  if (state.game === "cobra") return updateCobra(state, delta);
  if (state.game === "flower") return updateBreaker(state, delta);
  return updateBalance(state, delta);
}

export function clampPaddle(state: ArcadeSession) {
  state.paddleX =
    state.game === "flower"
      ? Math.max(52, Math.min(boardWidth - 52, state.paddleX))
      : Math.max(48, Math.min(boardHeight - 48, state.paddleX));
}

export function readBestScores(raw: string | null): BestScores | null {
  if (!raw) return null;
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) return null;
  const record = parsed as Record<string, unknown>;
  const valid = gameIds.every((key) => {
    const value = record[key];
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value < 1e6;
  });
  return valid ? (record as BestScores) : null;
}

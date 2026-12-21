export type ScrollTracker = {
  progress: number;
  smoothProgress: number;
  speed: number;
  update: (delta: number, smoothing?: number) => void;
};

export function createScrollTracker(): ScrollTracker {
  let lastY = -1;
  const tracker: ScrollTracker = {
    progress: 0,
    smoothProgress: 0,
    speed: 0,
    update(delta, smoothing = 3) {
      const limit = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      tracker.progress = limit > 0 ? y / limit : 0;
      tracker.smoothProgress += (tracker.progress - tracker.smoothProgress) * (1 - Math.exp(-delta * smoothing));
      tracker.speed = lastY < 0 ? 0 : Math.abs(y - lastY) / Math.max(delta, 1 / 120);
      lastY = y;
    },
  };
  return tracker;
}

export const smoothStep = (from: number, to: number, value: number) => {
  const k = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

export const cycle = (time: number, period: number) => (time % period) / period;

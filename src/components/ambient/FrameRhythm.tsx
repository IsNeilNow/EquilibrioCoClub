import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

/** Redibuja el fondo a ~30 fps solo con la pestaña visible, la ventana en foco y sin movimiento reducido. */
export function FrameRhythm({ fps = 30 }: { fps?: number }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId = 0;
    let lastFrame = 0;
    const interval = 1000 / fps;
    const tick = (now: number) => {
      frameId = requestAnimationFrame(tick);
      if (now - lastFrame < interval || document.hidden || reducedMotion.matches) return;
      lastFrame = now;
      invalidate();
    };
    invalidate();
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [fps, invalidate]);
  return null;
}

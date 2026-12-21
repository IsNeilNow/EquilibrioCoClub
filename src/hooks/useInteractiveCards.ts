import { useEffect } from "react";

const cardSelector = "[data-card]";
const maxTilt = 4;

/** Un único listener delegado: luz que sigue al puntero e inclinación suave en toda tarjeta `[data-card]`. */
export function useInteractiveCards() {
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let activeCard: HTMLElement | null = null;
    let frameId = 0;
    let lastEvent: PointerEvent | null = null;

    const release = (card: HTMLElement) => {
      card.removeAttribute("data-card-active");
      card.style.removeProperty("--card-rx");
      card.style.removeProperty("--card-ry");
    };

    const paint = () => {
      frameId = 0;
      const event = lastEvent;
      if (!event) return;
      const card = (event.target as Element | null)?.closest?.<HTMLElement>(cardSelector) ?? null;
      if (card !== activeCard) {
        if (activeCard) release(activeCard);
        activeCard = card;
        card?.setAttribute("data-card-active", "");
      }
      if (!card) return;
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      card.style.setProperty("--card-x", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--card-y", `${(y * 100).toFixed(1)}%`);
      if (!reducedMotion.matches) {
        card.style.setProperty("--card-rx", `${((0.5 - y) * maxTilt).toFixed(2)}deg`);
        card.style.setProperty("--card-ry", `${((x - 0.5) * maxTilt).toFixed(2)}deg`);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      lastEvent = event;
      if (!frameId) frameId = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      if (activeCard) release(activeCard);
      activeCard = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frameId);
      onLeave();
    };
  }, []);
}

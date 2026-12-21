import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type OpenLaw = { index: number; pinned: boolean };
export type PopoverPlacement = { top: number; left: number; width: number };

const hoverDelay = 650;
const closeDelay = 260;
const maxCardWidth = 380;
const navOffset = 76;

/** Abre la visión al dejar el puntero ~0,65 s o al pulsar; se cierra al salir, con Escape o tocando fuera. */
export function useLawPopover() {
  const [openLaw, setOpenLaw] = useState<OpenLaw | null>(null);
  const [placement, setPlacement] = useState<PopoverPlacement>({ top: 0, left: 0, width: maxCardWidth });
  const hoverTimer = useRef(0);
  const closeTimer = useRef(0);
  const items = useRef<(HTMLElement | null)[]>([]);
  const card = useRef<HTMLDivElement>(null);

  const place = useCallback((index: number) => {
    const item = items.current[index];
    if (!item) return;
    const box = item.getBoundingClientRect();
    const width = Math.min(maxCardWidth, window.innerWidth - 24);
    const height = card.current?.offsetHeight ?? 440;
    const below = window.innerHeight - box.bottom >= box.top;
    const top = below ? box.bottom + 8 : box.top - height - 8;
    setPlacement({
      width,
      left: Math.min(Math.max(12, box.left + box.width / 2 - width / 2), window.innerWidth - width - 12),
      top: Math.min(Math.max(navOffset, top), window.innerHeight - height - 12),
    });
  }, []);

  const open = useCallback(
    (index: number, pinned: boolean) => {
      window.clearTimeout(closeTimer.current);
      place(index);
      setOpenLaw({ index, pinned });
    },
    [place],
  );
  const close = useCallback(() => setOpenLaw(null), []);
  const scheduleClose = useCallback(() => {
    window.clearTimeout(hoverTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenLaw((current) => (current?.pinned ? current : null)), closeDelay);
  }, []);
  const cancelClose = useCallback(() => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!openLaw) return;
    const follow = () => place(openLaw.index);
    const onKey = (event: globalThis.KeyboardEvent) => event.key === "Escape" && close();
    const onOutside = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (!card.current?.contains(target) && !items.current[openLaw.index]?.contains(target)) close();
    };
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    return () => {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, [openLaw, place, close]);

  useEffect(
    () => () => {
      window.clearTimeout(hoverTimer.current);
      window.clearTimeout(closeTimer.current);
    },
    [],
  );

  const itemProps = (index: number) => ({
    ref: (node: HTMLElement | null) => void (items.current[index] = node),
    tabIndex: 0,
    "aria-haspopup": "dialog" as const,
    "aria-expanded": openLaw?.index === index,
    "data-active": openLaw?.index === index || undefined,
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      cancelClose();
      window.clearTimeout(hoverTimer.current);
      if (openLaw && !openLaw.pinned) open(index, false);
      else if (!openLaw) hoverTimer.current = window.setTimeout(() => open(index, false), hoverDelay);
    },
    onPointerLeave: (event: PointerEvent) => event.pointerType === "mouse" && scheduleClose(),
    onClick: () => (openLaw?.index === index && openLaw.pinned ? close() : open(index, true)),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (openLaw?.index === index) close();
      else open(index, true);
    },
  });

  const cardProps = {
    ref: card,
    onPointerEnter: cancelClose,
    onPointerLeave: (event: PointerEvent) => event.pointerType === "mouse" && scheduleClose(),
  };

  return { openLaw, placement, itemProps, cardProps };
}

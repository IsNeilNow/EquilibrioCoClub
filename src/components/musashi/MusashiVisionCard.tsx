import { lazy, Suspense, type PointerEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { dokkodoLaws, musashiVisions } from "@/data/musashiVisions";
import type { PopoverPlacement } from "./useLawPopover";

const MusashiScene = lazy(() => import("./MusashiScene").then((module) => ({ default: module.MusashiScene })));

type MusashiVisionCardProps = {
  index: number;
  light: boolean;
  placement: PopoverPlacement;
  cardProps: {
    ref: RefObject<HTMLDivElement | null>;
    onPointerEnter: () => void;
    onPointerLeave: (event: PointerEvent) => void;
  };
};

export function MusashiVisionCard({ index, light, placement, cardProps }: MusashiVisionCardProps) {
  const vision = musashiVisions[index];
  if (!vision) return null;
  const number = String(index + 1).padStart(2, "0");
  return createPortal(
    <div
      {...cardProps}
      className="musashi-vision"
      role="dialog"
      aria-label={`Precepto ${index + 1}: ${vision.title}`}
      style={{ top: placement.top, left: placement.left, width: placement.width }}
    >
      <div className="musashi-vision__scene">
        <Suspense fallback={null}>
          <MusashiScene key={index} motif={vision.motif} light={light} />
        </Suspense>
        <span className="musashi-vision__number">{number}</span>
      </div>
      <div className="musashi-vision__body">
        <p className="musashi-vision__title">{vision.title}</p>
        <p className="musashi-vision__law">{dokkodoLaws[index]}</p>
        <p>{vision.text}</p>
      </div>
    </div>,
    document.body,
  );
}

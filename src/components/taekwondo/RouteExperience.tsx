import { useLocation } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { useIdleReady, useIntroFinished } from "@/hooks/useIdleReady";
import { useCardReveal } from "@/hooks/useCardReveal";
import { useInteractiveCards } from "@/hooks/useInteractiveCards";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const RouteAmbient3D = lazy(() => import("@/components/ambient/RouteAmbient3D").then((module) => ({ default: module.RouteAmbient3D })));

export function RouteExperience({ children }: { children: React.ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const idle = useIdleReady();
  const introFinished = useIntroFinished();
  const ambientReady = idle && introFinished;
  useScrollReveal(pathname);
  useInteractiveCards();
  useCardReveal(pathname);

  return (
    <div className="route-experience" data-route={pathname}>
      <div className="route-ambient-3d" aria-hidden="true">
        {ambientReady && (
          <Suspense fallback={null}>
            <RouteAmbient3D pathname={pathname} />
          </Suspense>
        )}
      </div>
      <span
        className="route-experience__stroke route-experience__stroke--one"
        aria-hidden="true"
      />
      <span
        className="route-experience__stroke route-experience__stroke--two"
        aria-hidden="true"
      />
      {children}
    </div>
  );
}

import { useEffect } from "react";

export type HomeSceneMode = "dojo" | "history" | "world" | "aurora";

/** Publica el avance de la página; el paisaje lo dibuja RouteAmbient3D. */
export function HomeAtmosphere() {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>(".home-experience");
    if (!home) return;
    let frame = 0;
    const medir = () => {
      frame = 0;
      const limite = document.documentElement.scrollHeight - window.innerHeight;
      home.style.setProperty("--home-scroll", String(limite > 0 ? window.scrollY / limite : 0));
    };
    const alDesplazar = () => {
      frame ||= requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", alDesplazar);
    };
  }, []);

  return null;
}

import { useEffect, useState } from "react";

/** Se vuelve `true` cuando el navegador queda libre tras la hidratación, para diferir trabajo pesado. */
export function useIdleReady(timeout = 1200) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setReady(true), { timeout });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(id);
  }, [timeout]);
  return ready;
}

/** Se vuelve `true` cuando ya no hay intro en pantalla, para no competir con su escena 3D. */
export function useIntroFinished(selector = ".app-content--intro") {
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!document.querySelector(selector)) {
      setFinished(true);
      return;
    }
    const id = window.setInterval(() => {
      if (document.querySelector(selector)) return;
      window.clearInterval(id);
      setFinished(true);
    }, 400);
    return () => window.clearInterval(id);
  }, [selector]);
  return finished;
}

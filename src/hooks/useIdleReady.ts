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

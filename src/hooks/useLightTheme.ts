import { useSyncExternalStore } from "react";

const suscribir = (avisar: () => void) => {
  const observer = new MutationObserver(avisar);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

export const useLightTheme = () =>
  useSyncExternalStore(
    suscribir,
    () => document.documentElement.classList.contains("light"),
    () => false,
  );

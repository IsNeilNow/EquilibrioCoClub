import { useEffect } from "react";

const revealSelector = [
  "main [data-card]",
  "main article",
  "main .vocabulary-card",
  "main .poomsae-row",
  "main .arcade-card",
  "main .history-timeline__hero",
].join(", ");

const variants = ["rise", "ink", "tilt", "slide", "zoom", "fold", "drift"] as const;

/** Cada tarjeta entra al bajar con una animación distinta según su sección, escalonada entre hermanas. */
export function useCardReveal(pathname: string) {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    const registered = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8%", threshold: 0.12 },
    );

    const sections = () => Array.from(document.querySelectorAll("main section"));

    const scan = () => {
      const sectionList = sections();
      document.querySelectorAll<HTMLElement>(revealSelector).forEach((node) => {
        if (registered.has(node) || node.classList.contains("reveal") || node.closest("[data-no-reveal], [role='dialog']")) return;
        if (node.parentElement?.closest("[data-reveal]")) return;
        registered.add(node);
        const section = node.closest("section");
        const sectionIndex = section ? sectionList.indexOf(section) : 0;
        const siblings = node.parentElement ? Array.from(node.parentElement.children) : [node];
        const order = Math.max(0, siblings.indexOf(node)) % 6;
        const side = order % 2 ? "right" : "left";
        node.setAttribute("data-reveal", variants[Math.max(0, sectionIndex) % variants.length]!);
        node.setAttribute("data-reveal-side", side);
        node.style.setProperty("--reveal-delay", `${order * 75}ms`);
        observer.observe(node);
      });
    };

    let timer = window.setTimeout(scan, 200);
    const mutations = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 120);
    });
    const main = document.querySelector("main");
    if (main) mutations.observe(main, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(timer);
      mutations.disconnect();
      observer.disconnect();
    };
  }, [pathname]);
}

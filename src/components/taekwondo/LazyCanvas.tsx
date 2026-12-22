import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";

/**
 * Crea el lienzo una sola vez al acercarse a la pantalla y lo mantiene vivo mientras siga cerca,
 * pausando el dibujo cuando no se ve: así el scroll no crea ni destruye contextos WebGL.
 */
export function LazyCanvas({
  className,
  label,
  children,
  ...canvas
}: CanvasProps & { className?: string; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setMounted(true);
      },
      { rootMargin: "120% 0px" },
    );
    const far = new IntersectionObserver(
      ([entry]) => {
        if (entry && !entry.isIntersecting) setMounted(false);
      },
      { rootMargin: "400% 0px" },
    );
    const onScreen = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)));
    near.observe(node);
    far.observe(node);
    onScreen.observe(node);
    return () => {
      near.disconnect();
      far.disconnect();
      onScreen.disconnect();
    };
  }, []);

  return (
    <div ref={host} className={className} role="img" aria-label={label}>
      {mounted && (
        <Canvas
          resize={{ offsetSize: true }}
          dpr={[1, 1.6]}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          {...canvas}
          frameloop={visible ? canvas.frameloop ?? "always" : "never"}
        >
          {children}
        </Canvas>
      )}
    </div>
  );
}

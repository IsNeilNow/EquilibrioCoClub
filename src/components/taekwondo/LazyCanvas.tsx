import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";

/** Monta el lienzo solo cuando está cerca de la pantalla, para no agotar los contextos WebGL. */
export function LazyCanvas({
  className,
  label,
  children,
  ...canvas
}: CanvasProps & { className?: string; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setNear(Boolean(entry?.isIntersecting)),
      { rootMargin: "160px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={host} className={className} role="img" aria-label={label}>
      {near && (
        <Canvas resize={{ offsetSize: true }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }} {...canvas}>
          {children}
        </Canvas>
      )}
    </div>
  );
}

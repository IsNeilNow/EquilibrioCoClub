import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { landOutlines, worldPlaces, type PlaceId } from "@/data/worldPlaces";
import { useLightTheme } from "@/hooks/useLightTheme";

export type GlobeFocus = { places: PlaceId[]; routes: [PlaceId, PlaceId][] };

const arcSegments = 72;
const flightSeconds = 1.8;
const degrees = Math.PI / 180;

function toVector(lat: number, lon: number, radius = 1) {
  const phi = lat * degrees;
  const lambda = lon * degrees;
  return new THREE.Vector3(
    Math.cos(phi) * Math.sin(lambda),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(lambda),
  ).multiplyScalar(radius);
}

function placeVector(id: PlaceId, radius = 1) {
  const place = worldPlaces[id];
  return toVector(place.lat, place.lon, radius);
}

function insidePolygon(lon: number, lat: number, polygon: [number, number][]) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]!;
    const [xj, yj] = polygon[j]!;
    if (
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    )
      inside = !inside;
  }
  return inside;
}

function landGeometry() {
  const positions: number[] = [];
  for (let lat = -58; lat <= 82; lat += 1.6) {
    const step = 1.6 / Math.max(0.2, Math.cos(lat * degrees));
    for (let lon = -180; lon < 180; lon += step) {
      if (landOutlines.some((polygon) => insidePolygon(lon, lat, polygon))) {
        positions.push(...toVector(lat, lon, 1.004).toArray());
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  return geometry;
}

let landCache: THREE.BufferGeometry | null = null;

function sharedLand() {
  landCache ??= landGeometry();
  return landCache;
}

function arcPoints(from: THREE.Vector3, to: THREE.Vector3) {
  const start = from.clone().normalize();
  const end = to.clone().normalize();
  const angle = start.angleTo(end);
  const lift = 0.06 + angle * 0.2;
  return Array.from({ length: arcSegments + 1 }, (_, index) => {
    const t = index / arcSegments;
    const point = new THREE.Vector3().copy(start).lerp(end, t).normalize();
    if (angle > 0.0001) {
      const sinAngle = Math.sin(angle);
      point
        .copy(start)
        .multiplyScalar(Math.sin((1 - t) * angle) / sinAngle)
        .add(end.clone().multiplyScalar(Math.sin(t * angle) / sinAngle));
    }
    return point.multiplyScalar(1.01 + Math.sin(Math.PI * t) * lift);
  });
}

function focusOf({ places, routes }: GlobeFocus) {
  const ids = [...places, ...routes.flat()];
  const vectors = ids.map((id) => placeVector(id));
  const center = vectors.reduce(
    (sum, vector) => sum.add(vector),
    new THREE.Vector3(),
  );
  if (center.lengthSq() < 1e-6) center.set(0, 0, 1);
  center.normalize();
  const spread = Math.max(
    0,
    ...vectors.map((vector) => vector.angleTo(center)),
  );
  return {
    lat: Math.asin(center.y),
    lon: Math.atan2(center.x, center.z),
    distance: THREE.MathUtils.clamp(3.75 + spread * 1.1, 3.75, 5),
  };
}

function Route({
  from,
  to,
  started,
  color,
}: {
  from: PlaceId;
  to: PlaceId;
  started: number;
  color: string;
}) {
  const { line, plane } = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(
      arcPoints(placeVector(from), placeVector(to)),
    );
    geometry.setDrawRange(0, 0);
    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.95,
    });
    return {
      line: new THREE.Line(geometry, material),
      plane: new THREE.Group(),
    };
  }, [from, to, color]);
  const points = useMemo(
    () => arcPoints(placeVector(from), placeVector(to)),
    [from, to],
  );
  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  useFrame(({ clock }) => {
    const progress = THREE.MathUtils.clamp(
      (clock.elapsedTime - started) / flightSeconds,
      0,
      1,
    );
    const eased = 1 - Math.pow(1 - progress, 3);
    const index = Math.round(eased * arcSegments);
    line.geometry.setDrawRange(0, index + 1);
    const current = points[Math.min(arcSegments, index)]!;
    const next = points[Math.min(arcSegments, index + 1)]!;
    plane.position.copy(current);
    plane.visible = progress < 1;
    if (!next.equals(current)) plane.lookAt(next);
  });

  return (
    <>
      <primitive object={line} />
      <primitive object={plane}>
        <mesh rotation-x={Math.PI / 2} scale={0.03}>
          <coneGeometry args={[0.7, 2.4, 10]} />
          <meshBasicMaterial color="#fff4d8" />
        </mesh>
        <mesh scale={[0.075, 0.012, 0.025]}>
          <boxGeometry />
          <meshBasicMaterial color="#fff4d8" />
        </mesh>
      </primitive>
    </>
  );
}

function Pin({
  id,
  color,
  delay,
}: {
  id: PlaceId;
  color: string;
  delay: number;
}) {
  const ring = useRef<THREE.Mesh>(null);
  const { position, quaternion } = useMemo(() => {
    const normal = placeVector(id).normalize();
    return {
      position: normal.clone().multiplyScalar(1.012),
      quaternion: new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        normal,
      ),
    };
  }, [id]);
  useFrame(({ clock }) => {
    const pulse = ((clock.elapsedTime + delay) % 1.6) / 1.6;
    if (!ring.current) return;
    ring.current.scale.setScalar(0.4 + pulse * 1.6);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = 1 - pulse;
  });
  return (
    <group position={position} quaternion={quaternion}>
      <mesh position-z={0.018}>
        <cylinderGeometry args={[0.004, 0.004, 0.04, 6]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position-z={0.04}>
        <sphereGeometry args={[0.014, 12, 10]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.03, 0.04, 32]} />
        <meshBasicMaterial color={color} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Globe({ focus, light }: { focus: GlobeFocus; light: boolean }) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const view = useRef({ lat: 0.6, lon: 2.2, distance: 3.6 });
  const [started, setStarted] = useState(0);
  const { camera, clock } = useThree();
  const land = useMemo(sharedLand, []);
  const target = useMemo(() => focusOf(focus), [focus]);
  useEffect(() => setStarted(clock.elapsedTime + 0.35), [focus, clock]);

  useFrame((state, frameDelta) => {
    const delta = Math.min(frameDelta, 1 / 20);
    const ease = 1 - Math.exp(-delta * 2.6);
    const current = view.current;
    const lonTurn = Math.atan2(
      Math.sin(target.lon - current.lon),
      Math.cos(target.lon - current.lon),
    );
    current.lon += lonTurn * ease;
    current.lat += (target.lat - current.lat) * ease;
    current.distance += (target.distance - current.distance) * ease;
    const drift = Math.sin(state.clock.elapsedTime * 0.3) * 0.05;
    if (tilt.current) tilt.current.rotation.x = current.lat;
    if (spin.current) spin.current.rotation.y = -current.lon + drift;
    camera.position.set(0, 0, current.distance);
    camera.lookAt(0, 0, 0);
  });

  const pinColor = light ? "#b3261e" : "#f2c14e";
  const routeColor = light ? "#b3261e" : "#ff6a4d";
  const pins = [...new Set([...focus.places, ...focus.routes.flat()])];

  return (
    <group ref={tilt}>
      <group ref={spin}>
        <mesh>
          <sphereGeometry args={[1, 64, 48]} />
          <meshStandardMaterial
            color={light ? "#e6dccb" : "#121820"}
            roughness={0.9}
          />
        </mesh>
        <points geometry={land}>
          <pointsMaterial
            color={light ? "#6b5a45" : "#c9b48f"}
            size={0.012}
            sizeAttenuation
            transparent
            opacity={0.9}
          />
        </points>
        {focus.routes.map(([from, to], index) => (
          <Route
            key={`${from}-${to}-${started}`}
            from={from}
            to={to}
            started={started + index * 0.18}
            color={routeColor}
          />
        ))}
        {pins.map((id, index) => (
          <Pin key={id} id={id} color={pinColor} delay={index * 0.4} />
        ))}
      </group>
    </group>
  );
}

export default function TimelineGlobe({ focus }: { focus: GlobeFocus }) {
  const light = useLightTheme();
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const onScreen = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setMounted(true);
      },
      { rootMargin: "80% 0px" },
    );
    onScreen.observe(node);
    near.observe(node);
    return () => {
      onScreen.disconnect();
      near.disconnect();
    };
  }, []);

  return (
    <div ref={host} className="timeline-globe" aria-hidden="true">
      {mounted && (
        <Canvas
          dpr={[1, 1.75]}
          frameloop={visible ? "always" : "never"}
          camera={{ position: [0, 0, 3.6], fov: 34 }}
          resize={{ offsetSize: true }}
          gl={{ alpha: true, antialias: true }}
        >
          <ambientLight intensity={light ? 1.4 : 0.7} />
          <directionalLight
            position={[-3, 2, 4]}
            intensity={light ? 1.2 : 2.2}
            color="#ffe6c4"
          />
          <mesh scale={1.06}>
            <sphereGeometry args={[1, 48, 32]} />
            <meshBasicMaterial
              color={light ? "#b3261e" : "#ff6a4d"}
              transparent
              opacity={0.07}
              side={THREE.BackSide}
            />
          </mesh>
          <Globe focus={focus} light={light} />
        </Canvas>
      )}
    </div>
  );
}

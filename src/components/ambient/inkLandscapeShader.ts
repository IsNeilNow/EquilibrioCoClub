export const inkLandscapeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;

export const inkLandscapeFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime, uScroll, uAspect, uScene, uLight, uFade;

  float hash(float n) { return fract(sin(n * 91.345) * 47453.545); }
  float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.545); }
  float noise1(float x) {
    float i = floor(x), f = fract(x);
    return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f));
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
  }
  float ridge(float x, float seed) {
    float h = noise1(x * 1.1 + seed) * 0.6;
    h += noise1(x * 2.7 + seed * 2.0) * 0.26;
    h += noise1(x * 7.0 + seed * 3.0) * 0.08;
    return h + noise1(x * 19.0 + seed) * 0.025;
  }
  float is(float scene) { return 1.0 - step(0.5, abs(uScene - scene)); }

  void main() {
    vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y - 0.5);
    float grain = noise2(gl_FragCoord.xy * 0.6) * 0.5 + noise2(gl_FragCoord.xy * vec2(0.06, 0.9)) * 0.5;
    vec3 paper = mix(vec3(0.052, 0.055, 0.07), vec3(0.945, 0.915, 0.85), uLight);
    vec3 wash = mix(vec3(0.15, 0.15, 0.175), vec3(0.79, 0.765, 0.71), uLight);
    vec3 red = mix(vec3(0.5, 0.09, 0.075), vec3(0.78, 0.2, 0.15), uLight);
    vec3 color = paper + (grain - 0.5) * 0.018;
    float drift = uTime * 0.006;

    vec2 sun = vec2(uAspect * 0.3, 0.24 - uScroll * 0.34);
    float size = 0.15;
    if (is(1.0) > 0.5) { sun = vec2(-uAspect * 0.3, 0.2 - uScroll * 0.2); size = 0.12; }
    if (is(3.0) > 0.5) { sun = vec2(0.0, 0.02); size = 0.0; }
    if (is(4.0) > 0.5) { sun = vec2(uAspect * 0.18, 0.1 - uScroll * 0.16); size = 0.24; }
    float rough = (noise2(p * 34.0) - 0.5) * 0.004;
    float edge = length(p - sun) + rough;
    float brush = 0.72 + 0.28 * noise2(vec2(p.x * 8.0, p.y * 70.0));
    color = mix(color, red, smoothstep(size, size - 0.006, edge) * mix(0.8, 0.5, uLight) * brush * step(0.01, size));
    color += red * 0.2 * exp(-edge * 4.2) * step(0.01, size);

    for (int i = 0; i < 4; i++) {
      float k = float(i);
      float depth = k / 3.0;
      float lift = uScroll * (0.05 + depth * 0.14);
      float low = is(3.0) * 0.16 + is(2.0) * 0.12;
      float h = ridge(p.x * (0.9 + depth * 0.5) + drift * (1.0 + k) + k * 7.3 + uScene * 13.0, k * 4.1 + 2.0);
      float top = -0.36 - depth * 0.1 - low + h * (0.52 - depth * 0.2) + lift;
      float body = smoothstep(top + 0.004, top - 0.004, p.y);
      float fade = exp(-(top - p.y) * (4.6 - depth * 1.4));
      float texture2 = 0.74 + 0.26 * noise2(vec2(p.x * 26.0 + k * 9.0, p.y * 60.0));
      vec3 tone = mix(wash, mix(vec3(0.085, 0.087, 0.105), vec3(0.68, 0.655, 0.6), uLight), depth);
      color = mix(color, tone, body * fade * texture2 * 0.92);
    }

    if (is(1.0) > 0.5) {
      for (int i = 0; i < 2; i++) {
        float k = float(i);
        vec2 c = p - vec2(uAspect * (0.3 - k * 0.14), -0.3 + k * 0.13 + uScroll * 0.1);
        float w = 0.34 - k * 0.12;
        float x = abs(c.x) / w;
        float eave = pow(x, 3.0) * 0.06;
        float roof = step(x, 1.0) * step(eave, c.y) * step(c.y, 0.1 * (1.0 - pow(x, 0.8)) + 0.022 + eave);
        float wall = step(x, 0.72) * step(-0.14, c.y) * step(c.y, eave);
        float posts = step(0.9, fract(c.x / w * 3.1 + 0.55));
        color = mix(color, mix(vec3(0.035, 0.036, 0.045), vec3(0.56, 0.54, 0.5), uLight), roof * 0.9);
        color = mix(color, mix(red * 0.8, wash, 0.35), wall * (0.22 + posts * 0.55) * mix(1.0, 0.4, uLight));
      }
    }

    if (is(2.0) > 0.5) {
      for (int i = 0; i < 7; i++) {
        float k = float(i);
        float side = mod(k, 2.0) < 0.5 ? -1.0 : 1.0;
        float x0 = side * uAspect * (0.5 - 0.045 * floor(k / 2.0) - hash(k + 3.0) * 0.02);
        float sway = sin(uTime * 0.35 + k) * 0.008 * (p.y + 0.5);
        float d = abs(p.x - x0 - sway - side * (p.y * 0.02));
        float node = fract(p.y * (2.6 + hash(k)) + hash(k * 2.0) + uScroll * 0.6);
        float width = 0.0075 + hash(k + 9.0) * 0.005 + smoothstep(0.03, 0.0, node) * 0.0025;
        float stalk = smoothstep(width, width - 0.0025, d) * smoothstep(0.0, 0.02, abs(node - 0.01));
        color = mix(color, mix(wash * 1.25, vec3(0.2, 0.3, 0.24), 0.4), stalk * (0.3 + 0.35 * hash(k + 1.0)));
      }
    }

    if (is(4.0) > 0.5) {
      for (int i = 0; i < 6; i++) {
        float k = float(i);
        vec2 c = p - vec2(mod(uTime * (0.012 + hash(k) * 0.008) + hash(k + 2.0) * 3.0, uAspect + 0.4) - uAspect * 0.5 - 0.2, 0.06 + hash(k + 5.0) * 0.36);
        float s = 0.035 + hash(k + 7.0) * 0.03;
        c /= s;
        float flap = sin(uTime * 2.2 + k * 2.0) * 0.35;
        float wing = abs(c.y - abs(c.x) * (0.5 + flap) * (1.0 - abs(c.x) * 0.45));
        float bird = smoothstep(0.12 * (1.1 - abs(c.x)), 0.0, wing) * step(abs(c.x), 1.0);
        bird = max(bird, smoothstep(0.1, 0.05, length(c * vec2(0.34, 1.0) - vec2(0.1, 0.0))));
        color = mix(color, mix(vec3(0.82, 0.78, 0.7), vec3(0.16), uLight), bird * 0.7);
      }
    }

    float mist = noise2(vec2(p.x * 1.6 - uTime * 0.02, p.y * 5.0)) * smoothstep(0.1, -0.35, p.y);
    color = mix(color, paper, mist * 0.42);
    color *= 1.0 - 0.22 * dot(p / vec2(uAspect, 1.0), p / vec2(uAspect, 1.0)) * (1.0 - uLight);
    gl_FragColor = vec4(mix(paper, color, uFade), 1.0);
  }
`;

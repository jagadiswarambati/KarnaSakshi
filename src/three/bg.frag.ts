export const BG_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const BG_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScrollVel;
  uniform float uVoice;
  uniform vec2 uResolution;
  uniform float uOctaves;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      if (float(i) >= uOctaves) break;
      v += a * noise2D(p);
      p = p * 2.02 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;
    float drift = uTime * 0.02 + uScrollVel * 0.08;

    vec2 warp = vec2(
      fbm(uv * 1.4 + vec2(drift, -drift * 0.6)),
      fbm(uv * 1.4 + vec2(-drift * 0.5, drift + 3.2))
    );
    float f = fbm(uv * 1.8 + warp * 1.35);

    vec3 ink = vec3(0.047, 0.063, 0.141);       // #0C1024
    vec3 surface = vec3(0.082, 0.106, 0.227);   // #151B3A
    vec3 saffron = vec3(1.0, 0.561, 0.122);     // #FF8F1F
    vec3 teal = vec3(0.239, 0.839, 0.753);      // #3DD6C0

    vec3 col = mix(ink, surface, smoothstep(0.25, 0.75, f));
    float aurora = smoothstep(0.58, 0.92, f) * (0.08 + uVoice * 0.07);
    col += mix(teal, saffron, warp.x) * aurora;

    // Vignette smoothstep(0.55..1.0) and subtle 6% film grain
    float dist = length(vUv - 0.5) * 1.414;
    col *= 1.0 - smoothstep(0.55, 1.0, dist) * 0.45;
    float grain = (hash21(vUv * uResolution + fract(uTime * 17.0)) - 0.5) * 0.06;
    col = clamp(col + grain, 0.0, 0.18);

    gl_FragColor = vec4(col, 1.0);
  }
`;

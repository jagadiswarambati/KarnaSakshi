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

    vec3 pureWhite = vec3(1.0, 1.0, 1.0);
    vec3 softTint = vec3(0.955, 0.972, 0.996);  // #F4F8FE subtle ice blue
    vec3 warmTint = vec3(0.992, 0.980, 0.945);  // #FDFAF1 whisper warm paper

    vec3 col = mix(pureWhite, softTint, smoothstep(0.35, 0.85, f) * 0.75);
    float driftWash = smoothstep(0.60, 0.95, f) * (0.35 + uVoice * 0.2);
    col = mix(col, warmTint, warp.x * driftWash);

    gl_FragColor = vec4(clamp(col, 0.93, 1.0), 1.0);
  }
`;

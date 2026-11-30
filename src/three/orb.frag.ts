export const ORB_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uHalo;
  uniform float uRing;
  uniform float uBrightness;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uHaloColor;

  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vNoise;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
    float fresnel = pow(1.0 - max(0.0, dot(n, viewDir)), 2.0);
    float light = clamp(dot(n, normalize(vec3(-0.35, 0.55, 0.8))), 0.0, 1.0);

    vec3 sheen = mix(vec3(0.95, 0.97, 1.0), uPrimaryColor, 0.35 + light * 0.45);
    vec3 band = mix(sheen, uSecondaryColor, clamp(vNoise * 1.15, 0.0, 0.72));
    band += uHaloColor * (uHalo * fresnel * 0.65);
    band += uPrimaryColor * (uRing * fresnel * 0.55);
    band = mix(band, vec3(1.0), (1.0 - light) * 0.14);
    band *= mix(0.92, 1.08, fresnel * (0.4 + uAmp * 1.4)) * uBrightness;

    gl_FragColor = vec4(clamp(band, 0.0, 1.0), 0.94);
  }
`;

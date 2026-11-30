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
    vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
    float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormal), viewDir)), 2.2);

    vec3 base = mix(uSecondaryColor, uPrimaryColor, clamp(vNoise * 1.25, 0.0, 1.0));
    base += uHaloColor * (uHalo * fresnel * 0.85);
    base += uSecondaryColor * (uRing * fresnel * 0.75);
    base *= (1.0 + fresnel * (0.45 + uAmp * 1.6)) * uBrightness;

    gl_FragColor = vec4(base, 0.96);
  }
`;

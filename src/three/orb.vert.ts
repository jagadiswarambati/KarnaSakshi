export const ORB_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uSpeed;
  uniform float uRadius;

  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vNoise;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float valueNoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float domainWarp(vec3 p) {
    vec3 q = vec3(
      valueNoise(p + vec3(0.0, 0.0, uTime * uSpeed * 0.45)),
      valueNoise(p + vec3(5.2, 1.3, uTime * uSpeed * 0.35)),
      valueNoise(p + vec3(2.1, 3.7, -uTime * uSpeed * 0.4))
    );
    return valueNoise(p + 1.45 * q);
  }

  void main() {
    float n = domainWarp(normal * 2.1);
    vNoise = n;
    vNormal = normalize(normalMatrix * normal);
    float displaced = uRadius + (n - 0.5) * uAmp * 1.4;
    vec3 finalPos = position * displaced;
    vPos = finalPos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
  }
`;

import { useGSAP } from '@gsap/react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { createFrameWatch } from '../logic/gpuGuard.js';
import { DURATIONS_S, EASINGS, ensureMotionTokens } from '../motion/tokens.ts';
import { isMobileViewport } from './capabilities.ts';
import { ORB_FRAGMENT_SHADER } from './orb.frag.ts';
import { ORB_VERTEX_SHADER } from './orb.vert.ts';
import type { OrbUniformState, VoiceOrbInput, VoiceOrbState } from './orbTypes.ts';

gsap.registerPlugin(useGSAP);

interface OrbMeshProps extends VoiceOrbInput {
  paused: boolean;
  onFrameBudgetExceeded: () => void;
}

const TARGETS: Record<VoiceOrbState, OrbUniformState> = {
  idle: { amp: 0.06, speed: 0.3, radius: 1.0, halo: 0.0, ring: 0.0 },
  listening: { amp: 0.14, speed: 0.9, radius: 1.02, halo: 0.25, ring: 0.35 },
  thinking: { amp: 0.04, speed: 2.2, radius: 0.94, halo: 0.15, ring: 0.2 },
  speaking: { amp: 0.18, speed: 1.4, radius: 1.04, halo: 0.35, ring: 0.65 },
  'confirm-waiting': { amp: 0.07, speed: 0.55, radius: 1.0, halo: 1.0, ring: 0.25 },
  saved: { amp: 0.06, speed: 0.45, radius: 1.0, halo: 0.15, ring: 1.0 },
};

const G_BLUE = new THREE.Color('#1967D2');
const G_GREEN = new THREE.Color('#137333');
const G_YELLOW = new THREE.Color('#F9AB00');
const G_RED = new THREE.Color('#C5221F');

function OrbMesh({
  state,
  micLevelDb = -90,
  ttsBoundaryTick = 0,
  paused,
  onFrameBudgetExceeded,
}: OrbMeshProps) {
  const scopeRef = useRef<THREE.Mesh>(null);
  const orbStateRef = useRef<OrbUniformState>({ ...TARGETS.idle });
  const prevStateRef = useRef<VoiceOrbState>(state);
  const smoothedMicRef = useRef(0);
  const lastRippleRef = useRef(0);
  const lastBoundaryTickRef = useRef(ttsBoundaryTick);
  const boundaryPulseRef = useRef(0);
  const watchRef = useRef(createFrameWatch());

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.05, 5), []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ORB_VERTEX_SHADER,
        fragmentShader: ORB_FRAGMENT_SHADER,
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
          uAmp: { value: TARGETS.idle.amp },
          uSpeed: { value: TARGETS.idle.speed },
          uRadius: { value: TARGETS.idle.radius },
          uHalo: { value: 0 },
          uRing: { value: 0 },
          uBrightness: { value: 1.0 },
          uPrimaryColor: { value: G_BLUE.clone() },
          uSecondaryColor: { value: G_GREEN.clone() },
          uHaloColor: { value: G_YELLOW.clone() },
        },
      }),
    []
  );

  useEffect(() => {
    ensureMotionTokens();
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useEffect(() => {
    if (ttsBoundaryTick !== lastBoundaryTickRef.current) {
      lastBoundaryTickRef.current = ttsBoundaryTick;
      boundaryPulseRef.current = 1.0;
    }
  }, [ttsBoundaryTick]);

  useGSAP(
    () => {
      const prev = prevStateRef.current;
      prevStateRef.current = state;
      const target = TARGETS[state];

      const isListeningToThinking = prev === 'listening' && state === 'thinking';
      const isToIdle = state === 'idle' && prev !== 'idle';
      const duration = isListeningToThinking
        ? DURATIONS_S.dur2
        : isToIdle
          ? DURATIONS_S.dur4
          : DURATIONS_S.dur3;
      const ease = isToIdle ? EASINGS.breath : EASINGS.out;

      gsap.to(orbStateRef.current, {
        ...target,
        duration,
        ease,
      });
    },
    { dependencies: [state], scope: scopeRef }
  );

  useFrame((clockState, delta) => {
    if (paused) return;
    if (watchRef.current.pushFrame(delta * 1000)) {
      onFrameBudgetExceeded();
      return;
    }

    const t = clockState.clock.getElapsedTime();
    const s = orbStateRef.current;
    let dynAmp = s.amp;
    let dynRadius = s.radius;
    let dynRing = s.ring;
    let brightness = 1.0;

    if (state === 'idle') {
      dynRadius = s.radius * (1.015 + 0.015 * Math.sin((t * Math.PI) / 2));
    } else if (state === 'listening') {
      const normMic = Math.max(0, Math.min(1, (micLevelDb + 60) / 45));
      const coeff = normMic > smoothedMicRef.current ? 0.45 : 0.14;
      smoothedMicRef.current += (normMic - smoothedMicRef.current) * coeff;
      smoothedMicRef.current += (normMic - smoothedMicRef.current) * 0.25;
      dynAmp = 0.05 + smoothedMicRef.current * 0.24;
      if (smoothedMicRef.current > 0.18 && t - lastRippleRef.current > 0.18) {
        lastRippleRef.current = t;
        dynRing = 0.9;
      }
    } else if (state === 'speaking') {
      brightness = 1.08;
      if (boundaryPulseRef.current > 0.05) {
        boundaryPulseRef.current *= 0.88;
        dynAmp = 0.1 + boundaryPulseRef.current * 0.2;
      } else {
        const synthEnv = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 3.2);
        const jitter = 0.8 + 0.4 * Math.abs(Math.sin(t * 7.3));
        dynAmp = 0.08 + synthEnv * jitter * 0.14;
      }
    }

    const u = material.uniforms;
    if (u.uTime) u.uTime.value = t;
    if (u.uAmp) u.uAmp.value = dynAmp;
    if (u.uSpeed) u.uSpeed.value = s.speed;
    if (u.uRadius) u.uRadius.value = dynRadius;
    if (u.uHalo) u.uHalo.value = s.halo;
    if (u.uRing) u.uRing.value = dynRing;
    if (u.uBrightness) u.uBrightness.value = brightness;
    if (u.uPrimaryColor && u.uPrimaryColor.value instanceof THREE.Color) {
      u.uPrimaryColor.value.copy(
        state === 'saved'
          ? G_GREEN
          : state === 'confirm-waiting'
            ? G_YELLOW
            : state === 'listening'
              ? G_RED
              : G_BLUE
      );
    }
  });

  return <mesh ref={scopeRef} geometry={geometry} material={material} />;
}

export interface OrbCanvasProps extends VoiceOrbInput {
  onReady: () => void;
  onWebglFailed: () => void;
}

/**
 * Lazy-loaded React Three Fiber voice orb canvas with DPR caps, demand/pause loop,
 * desktop-only bloom, and automatic WebGL failure / frame-budget fallback.
 */
export default function OrbCanvas({
  onReady,
  onWebglFailed,
  sizePx = 192,
  ...orbProps
}: OrbCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
  const [offScreen, setOffScreen] = useState(false);
  const [mobile] = useState(() => isMobileViewport());
  const unmountedRef = useRef(false);

  useEffect(() => {
    return () => {
      unmountedRef.current = true;
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setOffScreen(!entry.isIntersecting);
      },
      { threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const paused = hidden || offScreen;
  const frameloop = paused ? 'never' : orbProps.state === 'idle' ? 'demand' : 'always';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{ width: sizePx, height: sizePx }}
      className="relative"
    >
      <Canvas
        dpr={[1, mobile ? 1.5 : 2]}
        frameloop={frameloop}
        camera={{ position: [0, 0, 3.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              if (!unmountedRef.current) {
                onWebglFailed();
              }
            },
            { once: true }
          );
          onReady();
        }}
      >
        <OrbMesh
          {...orbProps}
          paused={paused}
          onFrameBudgetExceeded={onWebglFailed}
        />
        {!mobile && (
          <EffectComposer>
            <Bloom intensity={0.35} luminanceThreshold={0.7} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}

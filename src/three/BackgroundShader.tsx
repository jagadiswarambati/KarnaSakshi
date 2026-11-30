import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { createFrameWatch } from '../logic/gpuGuard.js';
import { BG_FRAGMENT_SHADER, BG_VERTEX_SHADER } from './bg.frag.ts';
import { isMobileViewport } from './capabilities.ts';

interface ShaderQuadProps {
  voiceLevel: number;
  octaves: number;
  paused: boolean;
  onFrameBudgetExceeded: () => void;
}

function ShaderQuad({
  voiceLevel,
  octaves,
  paused,
  onFrameBudgetExceeded,
}: ShaderQuadProps) {
  const { size } = useThree();
  const watchRef = useRef(createFrameWatch());
  const lastScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
  const smoothedVelRef = useRef(0);

  const geometry = useMemo(() => new THREE.PlaneGeometry(2, 2), []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BG_VERTEX_SHADER,
        fragmentShader: BG_FRAGMENT_SHADER,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uTime: { value: 0 },
          uScrollVel: { value: 0 },
          uVoice: { value: 0 },
          uResolution: { value: new THREE.Vector2(1280, 800) },
          uOctaves: { value: octaves },
        },
      }),
    [octaves]
  );

  useEffect(() => {
    const resUniform = material.uniforms.uResolution;
    if (resUniform && resUniform.value instanceof THREE.Vector2) {
      resUniform.value.set(size.width, size.height);
    }
  }, [material, size.width, size.height]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    if (paused) return;
    if (watchRef.current.pushFrame(delta * 1000)) {
      onFrameBudgetExceeded();
      return;
    }

    const currentY = typeof window !== 'undefined' ? window.scrollY : 0;
    const rawVel = Math.max(-1, Math.min(1, (currentY - lastScrollYRef.current) / 80));
    lastScrollYRef.current = currentY;
    smoothedVelRef.current += (rawVel - smoothedVelRef.current) * 0.1;

    const { uTime, uScrollVel, uVoice } = material.uniforms;
    if (uTime) uTime.value = state.clock.getElapsedTime();
    if (uScrollVel) uScrollVel.value = smoothedVelRef.current;
    if (uVoice) uVoice.value = Math.max(0, Math.min(1, voiceLevel));
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

export interface BackgroundShaderProps {
  voiceLevel?: number;
  onWebglFailed: () => void;
}

/**
 * Fixed full-screen lazy WebGL fractal-noise background shader (<= 18% luminance),
 * capped DPR, pauses when document is hidden, and switches to static fallback if >20 ms/frame.
 */
export default function BackgroundShader({
  voiceLevel = 0,
  onWebglFailed,
}: BackgroundShaderProps) {
  const [hidden, setHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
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

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    >
      <Canvas
        dpr={[1, mobile ? 1.5 : 2]}
        frameloop={hidden ? 'never' : 'always'}
        orthographic
        camera={{ position: [0, 0, 1], zoom: 1 }}
        gl={{ antialias: false, alpha: false, powerPreference: 'low-power' }}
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
        }}
      >
        <ShaderQuad
          voiceLevel={voiceLevel}
          octaves={mobile ? 3 : 5}
          paused={hidden}
          onFrameBudgetExceeded={onWebglFailed}
        />
      </Canvas>
    </div>
  );
}

import { lazy, Suspense, useEffect, useState } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary.tsx';
import { canUseWebGL, scheduleAfterPaint } from './capabilities.ts';
import { OrbSvg } from './OrbSvg.tsx';
import type { VoiceOrbInput } from './orbTypes.ts';

const LazyOrbCanvas = lazy(() => import('./OrbCanvas.tsx'));

/**
 * VoiceOrb renders the LCP-safe inline SVG orb at first paint, lazy-loads the WebGL orb
 * during browser idle time when hardware and accessibility settings permit, and cross-fades
 * in over 300 ms. Falls back cleanly to OrbSvg on Calm mode, reduced motion, or WebGL failure.
 */
export function VoiceOrb(props: VoiceOrbInput) {
  const { calm = false, highContrast = false, sizePx = 192 } = props;
  const [mountWebGL, setMountWebGL] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const webglEligible = !webglFailed && canUseWebGL({ calm, highContrast });

  useEffect(() => {
    if (!webglEligible) {
      setMountWebGL(false);
      setWebglReady(false);
      return;
    }
    return scheduleAfterPaint(() => setMountWebGL(true));
  }, [webglEligible]);

  const showStaticFallback = !webglEligible || !webglReady;

  return (
    <div
      className="relative inline-flex flex-col items-center justify-center"
      style={{ minWidth: sizePx, minHeight: sizePx }}
    >
      <div
        className="transition-opacity duration-300"
        style={{ opacity: showStaticFallback ? 1 : 0 }}
      >
        <OrbSvg {...props} showStaticStatus={!webglEligible} />
      </div>

      {webglEligible && mountWebGL && (
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 transition-opacity duration-300"
          style={{ opacity: webglReady ? 1 : 0 }}
        >
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <LazyOrbCanvas
                {...props}
                onReady={() => setWebglReady(true)}
                onWebglFailed={() => {
                  setWebglFailed(true);
                  setWebglReady(false);
                }}
              />
            </Suspense>
          </ErrorBoundary>
        </div>
      )}
    </div>
  );
}

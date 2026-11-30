import { lazy, Suspense, useEffect, useState } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary.tsx';
import { useSettings } from '../engine/settings.tsx';
import { canUseWebGL, scheduleAfterPaint } from './capabilities.ts';
import { StaticBackground } from './StaticBackground.tsx';

const LazyBackgroundShader = lazy(() => import('./BackgroundShader.tsx'));

interface BackgroundHostProps {
  voiceLevel?: number;
}

/**
 * Renders StaticBackground immediately and upgrades to LazyBackgroundShader after first paint
 * only when hardware capabilities, Calm mode, reduced motion, and high-contrast allow it.
 */
export function BackgroundHost({ voiceLevel = 0 }: BackgroundHostProps) {
  const { calm, highContrast } = useSettings();
  const [mountShader, setMountShader] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const webglEligible = !webglFailed && canUseWebGL({ calm, highContrast });

  useEffect(() => {
    if (!webglEligible) {
      setMountShader(false);
      return;
    }
    return scheduleAfterPaint(() => setMountShader(true));
  }, [webglEligible]);

  return (
    <>
      <StaticBackground highContrast={highContrast} />
      {webglEligible && mountShader && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <LazyBackgroundShader
              voiceLevel={voiceLevel}
              onWebglFailed={() => setWebglFailed(true)}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </>
  );
}

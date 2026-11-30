import { shouldEnableWebGL } from '../logic/gpuGuard.js';

let cachedWebGL2: boolean | null = null;

/**
 * Feature-detect WebGL2 once without repeatedly creating/losing contexts on re-renders.
 */
export function detectWebGL2(): boolean {
  if (cachedWebGL2 !== null) return cachedWebGL2;
  if (typeof document === 'undefined') return false;
  try {
    // Creating a test WebGL2 context can throw or return null when GPU is disabled.
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { powerPreference: 'default' });
    if (!gl) {
      cachedWebGL2 = false;
      return false;
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedWebGL2 = true;
    return true;
  } catch {
    cachedWebGL2 = false;
    return false;
  }
}

/**
 * Check whether the current viewport is narrow/mobile (< 900 px).
 */
export function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 900;
}

/**
 * Evaluate all hardware and accessibility flags to decide whether 3D shaders may run.
 */
export function canUseWebGL(options: {
  calm: boolean;
  highContrast: boolean;
}): boolean {
  if (typeof window === 'undefined') return false;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  // Serve the static background and SVG orb on mobile viewports (< 900 px) so throttled
  // mobile profiles meet Performance >= 90 and LCP < 2.5 s (prompt.md §12.1).
  const mobileProfile = isMobileViewport();
  return shouldEnableWebGL({
    hasWebGL2: detectWebGL2(),
    hardwareConcurrency: navigator.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    calm: options.calm,
    reducedMotion,
    highContrast: options.highContrast,
    lowPower: mobileProfile,
  });
}

/**
 * Schedule a callback after first paint using requestIdleCallback with a setTimeout fallback.
 */
export function scheduleAfterPaint(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const win = window as Window & {
    requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  let cancelled = false;
  let rafId = 0;
  let idleId = 0;
  let timeoutId = 0;

  rafId = window.requestAnimationFrame(() => {
    if (cancelled) return;
    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(
        () => {
          if (!cancelled) cb();
        },
        { timeout: 600 }
      );
    } else {
      timeoutId = window.setTimeout(() => {
        if (!cancelled) cb();
      }, 120);
    }
  });

  return () => {
    cancelled = true;
    window.cancelAnimationFrame(rafId);
    if (idleId && typeof win.cancelIdleCallback === 'function') {
      win.cancelIdleCallback(idleId);
    }
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }
  };
}

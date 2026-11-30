import { useCallback, useEffect, useRef, useState } from 'react';
import { createEarconAdapter } from '../audio/earcons.ts';
import { LogoMark } from '../brand/LogoMark.tsx';
import { useAnnounce } from '../components/LiveRegion.tsx';
import { INTRO_MAX_MS } from '../config.ts';
import { useSettings } from '../engine/settings.tsx';
import type { Catalogue } from '../i18n/index.ts';

interface IntroOverlayProps {
  t: Catalogue;
}

const WAVE_PATH = 'M10 60 L35 60 L48 35 L62 85 L76 42 L88 60 L110 60';

/**
 * Non-blocking intro preloader (2.8 s max budget).
 * Content stays interactive beneath; skippable by button, click, key, scroll, or Esc.
 * Skipped on return visits (ks:intro-seen) with a quick 300 ms logo fade.
 * GSAP timeline is dynamically imported only on first motion-enabled visit so /demo
 * and initial paint pay zero GSAP bundle cost.
 */
export function IntroOverlay({ t }: IntroOverlayProps) {
  const { calm, mute, introSeen, markIntroSeen } = useSettings();
  const announce = useAnnounce();
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const skippedRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const timersRef = useRef<number[]>([]);
  const earconAdapterRef = useRef<ReturnType<typeof createEarconAdapter> | null>(null);
  const startedAtRef = useRef(
    typeof performance !== 'undefined' ? performance.now() : 0
  );

  const reduced =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const isCalmOrReduced = calm || reduced;

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((tId) => tId !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const finishIntro = useCallback(() => {
    if (skippedRef.current) return;
    skippedRef.current = true;
    markIntroSeen();
    if (import.meta.env.DEV && typeof performance !== 'undefined') {
      const elapsed = Math.round(performance.now() - startedAtRef.current);
      // Dev-only timing proof that intro never exceeds 2800 ms.
      console.info(`[KarnaSakshi] intro completed in ${elapsed} ms`);
    }
    setVisible(false);
  }, [markIntroSeen]);

  const skipNow = useCallback(() => {
    if (skippedRef.current) return;
    cleanupRef.current?.();
    cleanupRef.current = null;
    if (isCalmOrReduced) {
      finishIntro();
      return;
    }
    setFading(true);
    scheduleTimer(finishIntro, 200);
  }, [finishIntro, isCalmOrReduced, scheduleTimer]);

  useEffect(() => {
    announce(t.intro.announced);
  }, [announce, t.intro.announced]);

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
      cleanupRef.current?.();
      cleanupRef.current = null;
      earconAdapterRef.current?.dispose();
      earconAdapterRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onSkipEvent = () => skipNow();
    window.addEventListener('keydown', onSkipEvent, { once: true });
    window.addEventListener('wheel', onSkipEvent, { passive: true, once: true });
    window.addEventListener('touchstart', onSkipEvent, { passive: true, once: true });
    window.addEventListener('scroll', onSkipEvent, { passive: true, once: true });
    return () => {
      window.removeEventListener('keydown', onSkipEvent);
      window.removeEventListener('wheel', onSkipEvent);
      window.removeEventListener('touchstart', onSkipEvent);
      window.removeEventListener('scroll', onSkipEvent);
    };
  }, [skipNow, visible]);

  useEffect(() => {
    if (!visible) return;

    if (introSeen) {
      setFading(true);
      scheduleTimer(finishIntro, 300);
      return;
    }

    if (isCalmOrReduced) {
      scheduleTimer(() => {
        setFading(true);
        scheduleTimer(finishIntro, 200);
      }, 400);
      return;
    }

    const nav = navigator as Navigator & {
      userActivation?: { hasBeenActive: boolean };
    };
    if (nav.userActivation?.hasBeenActive && !mute) {
      const earcons = createEarconAdapter();
      earconAdapterRef.current = earcons;
      earcons.markGesture();
      earcons.setMuted(false);
      earcons.playIntroBreath();
      scheduleTimer(() => {
        earcons.dispose();
        if (earconAdapterRef.current === earcons) earconAdapterRef.current = null;
      }, 850);
    }

    // Hard budget ceiling so intro never blocks longer than 2.8 s.
    scheduleTimer(finishIntro, INTRO_MAX_MS);

    let cancelled = false;
    void import('./introTimeline.ts').then((mod) => {
      if (cancelled || skippedRef.current || !overlayRef.current) return;
      cleanupRef.current = mod.runIntroTimeline(overlayRef.current, finishIntro);
    });

    return () => {
      cancelled = true;
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, [finishIntro, introSeen, isCalmOrReduced, mute, scheduleTimer, visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      role="presentation"
      onClick={() => skipNow()}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg)] px-4 text-center transition-opacity duration-300 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          skipNow();
        }}
        className="fixed top-4 right-4 min-h-12 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2 text-sm font-semibold text-[var(--text)] hover:border-[var(--muted)]"
      >
        {t.intro.skip}
      </button>

      <div className="ks-intro-mark flex flex-col items-center gap-5">
        {introSeen || isCalmOrReduced ? (
          <LogoMark size={96} />
        ) : (
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <path
              className="ks-intro-wave"
              d={WAVE_PATH}
              stroke="var(--g-blue, #1967D2)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-5">
          <span
            lang="hi"
            className="ks-intro-hi font-bold text-[var(--g-blue)]"
            style={{
              fontFamily: 'var(--font-hi-display)',
              fontSize: 'var(--step-3)',
              lineHeight: 'var(--lh-hi-display)',
            }}
          >
            कर्णसाक्षी
          </span>
          <span
            className="ks-intro-en font-display font-bold text-[var(--text)]"
            style={{
              fontSize: 'var(--step-3)',
              lineHeight: 'var(--lh-latin-display)',
            }}
          >
            KarnaSakshi
          </span>
        </div>
      </div>
    </div>
  );
}

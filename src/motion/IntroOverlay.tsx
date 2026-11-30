import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { createEarconAdapter } from '../audio/earcons.ts';
import { LogoMark } from '../brand/LogoMark.tsx';
import { useAnnounce } from '../components/LiveRegion.tsx';
import { useSettings } from '../engine/settings.tsx';
import type { Catalogue } from '../i18n/index.ts';
import { SplitText, ensureMotionTokens } from './tokens.ts';

interface IntroOverlayProps {
  t: Catalogue;
}

const WAVE_PATH = 'M10 60 L35 60 L48 35 L62 85 L76 42 L88 60 L110 60';
const EAR_OUTLINE_PATH =
  'M68 20 C44 14 26 32 28 56 c1 18 10 24 14 36 c3 9 15 10 20 2';

/**
 * Non-blocking intro preloader (2.8 s max budget).
 * Content stays interactive beneath; skippable by button, click, key, scroll, or Esc.
 * Skipped on return visits (ks:intro-seen) with a quick 300 ms logo fade.
 */
export function IntroOverlay({ t }: IntroOverlayProps) {
  const { calm, mute, introSeen, markIntroSeen } = useSettings();
  const announce = useAnnounce();
  const [visible, setVisible] = useState(true);
  const overlayRef = useRef<HTMLDivElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const skippedRef = useRef(false);
  const startedAtRef = useRef(
    typeof performance !== 'undefined' ? performance.now() : 0
  );

  const reduced =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const isCalmOrReduced = calm || reduced;

  const finishIntro = () => {
    if (skippedRef.current) return;
    skippedRef.current = true;
    markIntroSeen();
    if (import.meta.env.DEV && typeof performance !== 'undefined') {
      const elapsed = Math.round(performance.now() - startedAtRef.current);
      // Dev-only timing proof that intro never exceeds 2800 ms.
      console.info(`[KarnaSakshi] intro completed in ${elapsed} ms`);
    }
    setVisible(false);
  };

  const skipNow = () => {
    if (skippedRef.current) return;
    const el = overlayRef.current;
    if (!el || isCalmOrReduced) {
      finishIntro();
      return;
    }
    gsap.killTweensOf(el);
    gsap.to(el, {
      opacity: 0,
      duration: 0.2,
      ease: 'power3.out',
      onComplete: finishIntro,
    });
  };

  useEffect(() => {
    announce(t.intro.announced);
  }, [announce, t.intro.announced]);

  useEffect(() => {
    if (!visible) return;
    const onKey = () => skipNow();
    const onWheel = () => skipNow();
    const onTouch = () => skipNow();
    const onScroll = () => skipNow();
    window.addEventListener('keydown', onKey, { once: true });
    window.addEventListener('wheel', onWheel, { passive: true, once: true });
    window.addEventListener('touchstart', onTouch, { passive: true, once: true });
    window.addEventListener('scroll', onScroll, { passive: true, once: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('scroll', onScroll);
    };
  });

  useGSAP(
    () => {
      if (!visible) return;
      ensureMotionTokens();

      // Return visit: 300 ms logo fade only.
      if (introSeen) {
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.3,
          ease: 'power3.out',
          onComplete: finishIntro,
        });
        return;
      }

      // Reduced motion or Calm mode: 400 ms static logo + plain opacity fade.
      if (isCalmOrReduced) {
        gsap.to(overlayRef.current, {
          opacity: 0,
          delay: 0.4,
          duration: 0.2,
          onComplete: finishIntro,
        });
        return;
      }

      // t = 0.00: play breath only if user already interacted and sound is unmuted.
      const nav = navigator as Navigator & {
        userActivation?: { hasBeenActive: boolean };
      };
      if (nav.userActivation?.hasBeenActive && !mute) {
        const earcons = createEarconAdapter();
        earcons.markGesture();
        earcons.setMuted(false);
        earcons.playIntroBreath();
        window.setTimeout(() => earcons.dispose(), 850);
      }

      const hiSplit = SplitText.create('.ks-intro-hi', {
        type: 'chars,lines',
        mask: 'lines',
      });
      const enSplit = SplitText.create('.ks-intro-en', {
        type: 'chars,lines',
        mask: 'lines',
      });

      const tl = gsap.timeline({
        onComplete: finishIntro,
      });

      tl.fromTo(
        '.ks-intro-wave',
        { drawSVG: '0%' },
        { drawSVG: '100%', duration: 0.65, ease: 'power3.out' },
        0.1
      )
        .to(
          '.ks-intro-wave',
          {
            morphSVG: EAR_OUTLINE_PATH,
            duration: 0.45,
            ease: 'expo.inOut',
          },
          0.75
        )
        .from(
          hiSplit.chars,
          {
            y: '100%',
            stagger: 0.03,
            duration: 0.45,
            ease: 'power3.out',
          },
          1.2
        )
        .from(
          enSplit.chars,
          {
            y: '100%',
            stagger: 0.03,
            duration: 0.4,
            ease: 'power3.out',
          },
          1.5
        )
        .to(
          '.ks-intro-mark',
          {
            scale: 0.6,
            opacity: 0,
            duration: 0.65,
            ease: 'expo.inOut',
          },
          1.95
        )
        .to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.65,
            ease: 'expo.inOut',
          },
          1.95
        );

      return () => {
        hiSplit.revert();
        enSplit.revert();
      };
    },
    { scope: overlayRef, dependencies: [visible, introSeen, isCalmOrReduced] }
  );

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      role="presentation"
      onClick={() => skipNow()}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-4 text-center"
    >
      <button
        ref={skipBtnRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          skipNow();
        }}
        className="fixed top-4 right-4 min-h-12 rounded-full border border-[var(--muted)] bg-[var(--ink)] px-5 py-2 text-sm font-semibold text-[var(--paper)]"
      >
        {t.intro.skip}
      </button>

      <div className="ks-intro-mark flex flex-col items-center gap-5">
        {introSeen || isCalmOrReduced ? (
          <LogoMark size={96} />
        ) : (
          <svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
          >
            <path
              className="ks-intro-wave"
              d={WAVE_PATH}
              stroke="#FF8F1F"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-5">
          <span
            lang="hi"
            className="ks-intro-hi font-bold text-[var(--saffron)]"
            style={{
              fontFamily: 'var(--font-hi-display)',
              fontSize: 'var(--step-3)',
              lineHeight: 'var(--lh-hi-display)',
            }}
          >
            कर्णसाक्षी
          </span>
          <span
            className="ks-intro-en font-display font-bold text-[var(--paper)]"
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

import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../engine/settings.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';
import { FooterCta } from '../sections/FooterCta.tsx';
import { Hero } from '../sections/Hero.tsx';
import { LedgerPreview } from '../sections/LedgerPreview.tsx';
import { Moment } from '../sections/Moment.tsx';
import { Privacy } from '../sections/Privacy.tsx';
import { Problem } from '../sections/Problem.tsx';
import { Roadmap } from '../sections/Roadmap.tsx';
import { Trust } from '../sections/Trust.tsx';

interface HomePageProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

/**
 * Story landing page ('/') assembling sections 1 to 8 in order.
 * Below-fold sections reveal progressively on scroll (and immediately on focus/hash/Calm).
 */
export function HomePage({ t, lang, onNavigate }: HomePageProps) {
  const { calm } = useSettings();
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollCtrlRef = useRef<{ scrollToMomentStep: (i: number) => void } | null>(null);
  const [momentStep, setMomentStep] = useState(0);

  const reduced =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const progressiveScroll = !calm && !reduced;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('.ks-reveal'));

    if (!progressiveScroll) {
      for (const el of targets) el.classList.add('is-revealed');
      return;
    }

    const revealSection = (target: HTMLElement | null) => {
      if (!target) return;
      target.classList.add('is-revealed');
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  revealSection(entry.target as HTMLElement);
                  observer?.unobserve(entry.target);
                }
              }
            },
            { threshold: 0.06, rootMargin: '0px 0px -6% 0px' }
          )
        : null;

    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.94) {
        revealSection(el);
      } else if (observer) {
        observer.observe(el);
      } else {
        revealSection(el);
      }
    }

    const onFocusIn = (e: FocusEvent) => {
      const section = (e.target as HTMLElement | null)?.closest<HTMLElement>('.ks-reveal') ?? null;
      revealSection(section);
    };

    const onHash = () => {
      const hashId = window.location.hash.replace(/^#/, '');
      if (!hashId) return;
      const hashTarget = document.getElementById(hashId);
      revealSection(hashTarget?.closest<HTMLElement>('.ks-reveal') ?? hashTarget);
    };

    onHash();
    root.addEventListener('focusin', onFocusIn);
    window.addEventListener('hashchange', onHash);

    return () => {
      observer?.disconnect();
      root.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('hashchange', onHash);
    };
  }, [progressiveScroll]);

  useEffect(() => {
    let cancelled = false;
    let destroyAll: (() => void) | null = null;

    void Promise.all([
      import('../motion/lenis.ts'),
      import('../motion/scroll.ts'),
      import('../motion/micro.ts'),
    ]).then(([lenisMod, scrollMod, microMod]) => {
      if (cancelled) return;
      const destroyLenis = lenisMod.mountLenis(calm);
      const scrollCtrl = scrollMod.mountLandingScroll({
        root: rootRef.current,
        calm,
        onMomentStep: setMomentStep,
      });
      scrollCtrlRef.current = scrollCtrl;
      const destroyMicro = microMod.attachFinePointerMicro(rootRef.current, calm);
      destroyAll = () => {
        destroyMicro();
        scrollCtrl.cleanup();
        scrollCtrlRef.current = null;
        destroyLenis();
      };
    });

    return () => {
      cancelled = true;
      destroyAll?.();
    };
  }, [calm]);

  const handleMomentStep = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(4, nextIdx));
    setMomentStep(bounded);
    scrollCtrlRef.current?.scrollToMomentStep(bounded);
  };

  return (
    <div ref={rootRef} data-progressive-scroll={progressiveScroll ? 'on' : 'off'}>
      <main id="main-content" tabIndex={-1} lang={lang} className="focus:outline-none">
        <Hero t={t} lang={lang} onNavigate={onNavigate} />
        <Problem t={t} lang={lang} />
        <Moment
          t={t}
          lang={lang}
          activeStep={momentStep}
          onSelectStep={handleMomentStep}
        />
        <Privacy t={t} lang={lang} />
        <Trust t={t} lang={lang} />
        <LedgerPreview t={t} lang={lang} />
        <Roadmap t={t} lang={lang} />
        <FooterCta t={t} lang={lang} onNavigate={onNavigate} />
      </main>
    </div>
  );
}

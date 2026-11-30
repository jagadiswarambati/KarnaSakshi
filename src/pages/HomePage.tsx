import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../engine/settings.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';
import { FooterCta, SiteFooter } from '../sections/FooterCta.tsx';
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
 * ScrollTrigger, Lenis, and fine-pointer micro-interactions load after first paint.
 */
export function HomePage({ t, lang, onNavigate }: HomePageProps) {
  const { calm } = useSettings();
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollCtrlRef = useRef<{ scrollToMomentStep: (i: number) => void } | null>(null);
  const [momentStep, setMomentStep] = useState(0);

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
    <div ref={rootRef}>
      <main id="main-content" tabIndex={-1} lang={lang}>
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
      <SiteFooter t={t} lang={lang} />
    </div>
  );
}

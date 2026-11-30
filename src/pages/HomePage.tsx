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
 */
export function HomePage({ t, lang, onNavigate }: HomePageProps) {
  return (
    <>
      <main id="main-content" tabIndex={-1} lang={lang}>
        <Hero t={t} lang={lang} onNavigate={onNavigate} />
        <Problem t={t} lang={lang} />
        <Moment t={t} lang={lang} />
        <Privacy t={t} lang={lang} />
        <Trust t={t} lang={lang} />
        <LedgerPreview t={t} lang={lang} />
        <Roadmap t={t} lang={lang} />
        <FooterCta t={t} lang={lang} onNavigate={onNavigate} />
      </main>
      <SiteFooter t={t} lang={lang} />
    </>
  );
}

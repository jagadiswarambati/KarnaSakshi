import { useSettings } from '../engine/settings.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';
import { VoiceOrb } from '../three/VoiceOrb.tsx';

interface HeroProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

/**
 * Section 1: Hero (100svh) with LCP-safe inline SVG voice orb placeholder
 * that upgrades lazily to the WebGL VoiceOrb after first paint.
 */
export function Hero({ t, lang, onNavigate }: HeroProps) {
  const { calm, highContrast } = useSettings();

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      lang={lang}
      className="mx-auto flex min-h-[calc(100svh-5rem)] max-w-5xl flex-col justify-center gap-8 px-4 py-12"
    >
      <div className="grid items-center gap-10 md:grid-cols-12">
        <div className="space-y-6 md:col-span-8">
          <h1
            id="hero-heading"
            className="font-bold text-[var(--paper)]"
            style={{ fontSize: 'var(--step-4)' }}
          >
            {t.home.heading}
          </h1>
          <p
            className="max-w-[65ch] text-[var(--muted)]"
            style={{ fontSize: 'var(--step-1)' }}
          >
            {t.home.lead}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="/demo"
              data-magnetic
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/demo');
              }}
              className="inline-flex min-h-12 items-center rounded-full bg-[var(--saffron)] px-6 py-3 font-bold text-[var(--ink)] no-underline hover:opacity-95"
            >
              {t.home.ctaDemo}
            </a>

            <a
              href="#moment"
              data-magnetic
              className="inline-flex min-h-12 items-center rounded-full border-2 border-[var(--paper)] px-6 py-3 font-semibold text-[var(--paper)] no-underline hover:bg-[var(--surface)]"
            >
              {t.home.ctaScene}
            </a>

            <a
              href="/demo"
              data-magnetic
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/demo');
              }}
              className="inline-flex min-h-12 items-center rounded-full border-2 border-[var(--teal)] px-6 py-3 font-semibold text-[var(--teal)] no-underline hover:bg-[var(--teal)] hover:text-[var(--ink)]"
            >
              {t.home.ctaVoice}
            </a>
          </div>
        </div>

        <div className="ks-hero-orb flex justify-center md:col-span-4">
          <VoiceOrb
            state="idle"
            calm={calm}
            highContrast={highContrast}
            sizePx={220}
            statusLabels={t.demo.orbStates}
          />
        </div>
      </div>
    </section>
  );
}

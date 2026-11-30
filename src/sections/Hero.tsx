import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';

interface HeroProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

/**
 * Section 1: Hero (100svh) with LCP-safe inline SVG voice orb placeholder,
 * headline option A, bilingual subline, and three action buttons.
 */
export function Hero({ t, lang, onNavigate }: HeroProps) {
  return (
    <section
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
              className="inline-flex min-h-12 items-center rounded-full border-2 border-[var(--paper)] px-6 py-3 font-semibold text-[var(--paper)] no-underline hover:bg-[var(--surface)]"
            >
              {t.home.ctaScene}
            </a>

            <a
              href="/demo"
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

        <div className="flex justify-center md:col-span-4">
          <svg
            width="220"
            height="220"
            viewBox="0 0 220 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label={t.home.orbLabel}
            className="max-w-full"
          >
            <defs>
              <radialGradient id="ks-orb-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FF8F1F" stopOpacity="0.45" />
                <stop offset="65%" stopColor="#3DD6C0" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#0C1024" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="110" cy="110" r="104" fill="url(#ks-orb-glow)" />
            <circle cx="110" cy="110" r="78" stroke="#FF8F1F" strokeWidth="2.5" strokeOpacity="0.55" />
            <circle cx="110" cy="110" r="56" stroke="#3DD6C0" strokeWidth="2" strokeDasharray="6 6" />
            <circle cx="110" cy="110" r="34" fill="#151B3A" stroke="#FF8F1F" strokeWidth="3" />
            <path
              d="M95 110h6l4-10 5 20 5-14 4 4h6"
              stroke="#3DD6C0"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}

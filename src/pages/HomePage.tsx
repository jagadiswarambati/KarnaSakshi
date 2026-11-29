import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';

interface HomePageProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

/**
 * Story landing page ('/') introducing KarnaSakshi, sample ₹400 scene, and honesty commitments.
 */
export function HomePage({ t, lang, onNavigate }: HomePageProps) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-4xl space-y-10 px-4 py-12 pb-24"
      lang={lang}
    >
      <section className="space-y-6">
        <h1
          className="font-bold text-[var(--paper)]"
          style={{ fontSize: 'var(--step-4)' }}
        >
          {t.home.heading}
        </h1>
        <p
          className="max-w-[68ch] text-[var(--muted)]"
          style={{ fontSize: 'var(--step-1)' }}
        >
          {t.home.lead}
        </p>
        <div>
          <a
            href="/demo"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/demo');
            }}
            className="inline-flex min-h-12 items-center rounded-full bg-[var(--saffron)] px-7 py-3 text-lg font-bold text-[var(--ink)] no-underline hover:opacity-90"
          >
            {t.home.ctaDemo}
          </a>
        </div>
      </section>

      <section aria-labelledby="sample-heading" className="ks-panel space-y-3 p-6 md:p-8">
        <h2
          id="sample-heading"
          className="font-bold text-[var(--honey)]"
          style={{ fontSize: 'var(--step-2)' }}
        >
          {t.home.sampleHeading}
        </h2>
        <p className="max-w-[68ch] text-[var(--paper)]">{t.home.sampleLine}</p>
      </section>

      <section aria-labelledby="never-heading" className="ks-panel p-6 md:p-8">
        <h2
          id="never-heading"
          className="font-bold text-[var(--paper)]"
          style={{ fontSize: 'var(--step-2)' }}
        >
          {t.never.heading}
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{t.home.neverSub}</p>

        <ul className="mt-5 flex flex-wrap gap-3" aria-label={t.never.heading}>
          {t.never.struck.map((phrase) => (
            <li
              key={phrase}
              className="rounded-[var(--r-sm)] border border-[var(--surface-border-color)] bg-[var(--ink)] px-3 py-1.5 text-[var(--muted)]"
            >
              <s>{phrase}</s>
            </li>
          ))}
        </ul>

        <h3 className="mt-8 text-lg font-semibold text-[var(--teal)]">
          {t.never.insteadLabel}
        </h3>
        <ul className="mt-3 flex flex-wrap gap-3">
          {t.never.alternatives.map((phrase) => (
            <li
              key={phrase}
              className="rounded-[var(--r-sm)] border border-[var(--teal)] bg-[var(--ink)] px-3 py-1.5 text-[var(--paper)]"
            >
              {phrase}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

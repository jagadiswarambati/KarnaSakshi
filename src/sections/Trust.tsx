import type { Catalogue, Lang } from '../i18n/index.ts';

interface TrustProps {
  t: Catalogue;
  lang: Lang;
}

/**
 * Section 5: Trust and honesty ("What we will never say") with large struck-out
 * banned word, approved alternatives, and honest simulation disclosure.
 */
export function Trust({ t, lang }: TrustProps) {
  return (
    <section
      id="trust"
      data-reveal-kind="trust"
      aria-labelledby="trust-heading"
      lang={lang}
      className="ks-reveal mx-auto max-w-6xl space-y-8 border-t border-[var(--border)] px-4 py-16"
    >
      <div className="space-y-4">
        <h2
          id="trust-heading"
          className="font-bold text-[var(--text)]"
          style={{ fontSize: 'var(--step-3)' }}
        >
          {t.never.heading}
        </h2>

        <p
          className="font-display relative inline-block font-bold text-[var(--muted)]"
          style={{ fontSize: 'var(--step-4)' }}
        >
          <s className="no-underline">{t.never.heroWord}</s>
          <svg
            viewBox="0 0 220 20"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-4 w-full -translate-y-1/2"
            aria-hidden="true"
          >
            <line
              className="ks-trust-strike"
              x1="4"
              y1="10"
              x2="216"
              y2="10"
              stroke="var(--g-red)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
        </p>
      </div>

      <ul className="flex flex-wrap gap-2.5" aria-label={t.never.heading}>
        {t.never.struck.map((phrase) => (
          <li
            key={phrase}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm text-[var(--muted)]"
          >
            <s>{phrase}</s>
          </li>
        ))}
      </ul>

      <div className="space-y-3">
        <h3 className="text-xl font-bold text-[var(--g-green-ink)]">
          {t.never.insteadLabel}
        </h3>
        <ul className="flex flex-wrap gap-2.5">
          {t.never.alternatives.map((phrase) => (
            <li
              key={phrase}
              className="rounded-full border border-[var(--g-green)] bg-[var(--g-green-soft)] px-4 py-2 text-sm font-semibold text-[var(--g-green-ink)]"
            >
              {phrase}
            </li>
          ))}
        </ul>
      </div>

      <div
        role="note"
        className="border-l-4 border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] p-5 text-[var(--text)]"
      >
        <p className="max-w-[65ch] font-medium">{t.home.trust.disclosure}</p>
      </div>
    </section>
  );
}

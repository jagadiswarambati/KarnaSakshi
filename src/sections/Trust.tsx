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
      aria-labelledby="trust-heading"
      lang={lang}
      className="mx-auto max-w-5xl space-y-8 px-4 py-16"
    >
      <div className="space-y-4">
        <h2
          id="trust-heading"
          className="font-bold text-[var(--paper)]"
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
              stroke="#FF8F1F"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </p>
      </div>

      <ul className="flex flex-wrap gap-3" aria-label={t.never.heading}>
        {t.never.struck.map((phrase) => (
          <li
            key={phrase}
            className="rounded-[var(--r-sm)] border border-[var(--surface-border-color)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--muted)]"
          >
            <s>{phrase}</s>
          </li>
        ))}
      </ul>

      <div className="space-y-3">
        <h3 className="text-xl font-bold text-[var(--teal)]">
          {t.never.insteadLabel}
        </h3>
        <ul className="flex flex-wrap gap-3">
          {t.never.alternatives.map((phrase) => (
            <li
              key={phrase}
              className="rounded-[var(--r-sm)] border border-[var(--teal)] bg-[var(--ink)] px-3.5 py-2 text-sm font-medium text-[var(--paper)]"
            >
              {phrase}
            </li>
          ))}
        </ul>
      </div>

      <div
        role="note"
        className="border-l-4 border-[var(--honey)] bg-[var(--surface)] p-5 text-[var(--paper)]"
      >
        <p className="max-w-[65ch]">{t.home.trust.disclosure}</p>
      </div>
    </section>
  );
}

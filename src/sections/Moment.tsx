import type { Catalogue, Lang } from '../i18n/index.ts';

interface MomentProps {
  t: Catalogue;
  lang: Lang;
}

/**
 * Section 3: The 5-second moment (#moment), explicitly numbered 1 to 5.
 * Includes a Skip link past the section and inward-curling ear wave SVG on step 3.
 */
export function Moment({ t, lang }: MomentProps) {
  return (
    <section
      id="moment"
      aria-labelledby="moment-heading"
      lang={lang}
      className="mx-auto max-w-5xl space-y-6 px-4 py-16"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2
          id="moment-heading"
          className="font-bold text-[var(--paper)]"
          style={{ fontSize: 'var(--step-3)' }}
        >
          {t.home.moment.heading}
        </h2>
        <a
          href="#privacy"
          className="inline-flex min-h-12 items-center text-sm font-semibold text-[var(--muted)] underline hover:text-[var(--paper)]"
        >
          {t.home.moment.skipLink}
        </a>
      </div>

      <ol className="grid gap-4 md:grid-cols-5">
        {t.home.moment.steps.map((step, idx) => {
          const isEarStep = idx === 2;
          const accent =
            idx === 0
              ? 'border-[var(--saffron)]'
              : idx === 3
                ? 'border-[var(--honey)]'
                : idx === 4
                  ? 'border-[var(--teal)]'
                  : 'border-[var(--surface-border-color)]';

          return (
            <li
              key={step.num}
              className={`flex flex-col justify-between gap-3 rounded-[var(--r-md)] border-2 bg-[var(--surface)] p-4 ${accent}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ink)] text-sm font-bold text-[var(--saffron)]">
                    {step.num}
                  </span>
                  <span className="text-xs font-semibold text-[var(--muted)]">
                    {step.detail}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[var(--paper)]">
                  {step.title}
                </h3>
                {isEarStep && (
                  <svg
                    viewBox="0 0 120 48"
                    className="h-10 w-full"
                    role="img"
                    aria-label={t.home.moment.earIllustrationLabel}
                  >
                    <path
                      d="M12 24c14-12 28-12 42 0M24 24c10-8 20-8 30 0"
                      stroke="#3DD6C0"
                      strokeWidth="2.5"
                      fill="none"
                      strokeLinecap="round"
                    />
                    <path
                      d="M84 10c-10-3-18 5-17 15 0 8 4 11 6 15 1 4 7 4 9 1"
                      stroke="#FF8F1F"
                      strokeWidth="3.5"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
              <p className="text-sm text-[var(--paper)]">{step.caption}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

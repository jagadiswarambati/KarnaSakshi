import type { Catalogue, Lang } from '../i18n/index.ts';

interface PrivacyProps {
  t: Catalogue;
  lang: Lang;
}

/**
 * Section 4: Privacy by design (#privacy) comparing a broadcast speaker
 * against KarnaSakshi's focused single-ear audio cone.
 */
export function Privacy({ t, lang }: PrivacyProps) {
  return (
    <section
      id="privacy"
      aria-labelledby="privacy-heading"
      lang={lang}
      className="mx-auto max-w-5xl space-y-8 px-4 py-16"
    >
      <h2
        id="privacy-heading"
        className="font-bold text-[var(--paper)]"
        style={{ fontSize: 'var(--step-3)' }}
      >
        {t.home.privacy.heading}
      </h2>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="ks-panel space-y-4 p-6">
          <h3 className="text-lg font-bold text-[var(--honey)]">
            {t.home.privacy.leftTitle}
          </h3>
          <svg
            viewBox="0 0 320 150"
            className="w-full"
            role="img"
            aria-label={t.home.privacy.leftLabel}
          >
            {/* Speaker box (no brand logos) */}
            <rect x="28" y="45" width="44" height="60" rx="8" fill="#1E2650" stroke="#F3C969" strokeWidth="2" />
            <circle cx="50" cy="75" r="10" fill="#F3C969" />
            {/* Outward broadcast rings */}
            <circle className="ks-priv-wave" cx="50" cy="75" r="38" stroke="#F3C969" strokeWidth="2" strokeOpacity="0.7" fill="none" />
            <circle className="ks-priv-wave" cx="50" cy="75" r="68" stroke="#F3C969" strokeWidth="1.5" strokeOpacity="0.45" fill="none" />
            <circle className="ks-priv-wave" cx="50" cy="75" r="98" stroke="#F3C969" strokeWidth="1.5" strokeOpacity="0.25" fill="none" />
            {/* Bystander silhouettes */}
            <circle cx="205" cy="60" r="10" fill="#B7BCD6" />
            <path d="M190 98c0-11 30-11 30 0" fill="#B7BCD6" />
            <circle cx="265" cy="72" r="10" fill="#B7BCD6" />
            <path d="M250 110c0-11 30-11 30 0" fill="#B7BCD6" />
          </svg>
        </div>

        <div className="ks-panel space-y-4 border-2 border-[var(--teal)] p-6">
          <h3 className="text-lg font-bold text-[var(--teal)]">
            {t.home.privacy.rightTitle}
          </h3>
          <svg
            viewBox="0 0 320 150"
            className="w-full"
            role="img"
            aria-label={t.home.privacy.rightLabel}
          >
            {/* Focused cone into single ear */}
            <path
              d="M40 46L210 75L40 104"
              fill="#3DD6C0"
              fillOpacity="0.12"
              stroke="#3DD6C0"
              strokeWidth="2"
            />
            <path
              d="M80 60c24 5 46 10 86 15M80 90c24-5 46-10 86-15"
              stroke="#3DD6C0"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M252 44c-18-5-32 9-30 27 1 13 7 18 10 27 2 7 11 8 15 2"
              stroke="#FF8F1F"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="266" cy="75" r="4.5" fill="#F5EEDC" />
          </svg>
        </div>
      </div>

      <p className="max-w-[65ch] text-lg font-semibold text-[var(--paper)]">
        {t.home.privacy.copy}
      </p>
    </section>
  );
}

import { useSettings } from '../engine/settings.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';
export { SiteFooter } from '../components/SiteFooter.tsx';

interface FooterCtaProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

/**
 * Section 8 CTA block rendered inside <main> with a slow orbital accent ring in non-Calm mode.
 */
export function FooterCta({ t, lang, onNavigate }: FooterCtaProps) {
  const { calm } = useSettings();

  return (
    <section
      id="footer-cta"
      data-reveal-kind="cta"
      aria-labelledby="footer-cta-heading"
      lang={lang}
      className="ks-reveal mx-auto flex max-w-6xl flex-col items-center gap-6 border-t border-[var(--border)] px-4 py-16 text-center"
    >
      <h2
        id="footer-cta-heading"
        className="font-bold text-[var(--text)]"
        style={{ fontSize: 'var(--step-3)' }}
      >
        {t.home.footer.heading}
      </h2>

      <div className="relative inline-flex items-center justify-center p-6">
        <svg
          viewBox="0 0 260 120"
          className={`pointer-events-none absolute inset-0 h-full w-full ${calm ? '' : 'ks-float-gentle'}`}
          role="presentation"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="4"
            width="252"
            height="112"
            rx="56"
            fill="none"
            stroke="var(--g-blue)"
            strokeWidth="2"
            strokeOpacity="0.45"
            strokeDasharray="8 6"
          />
        </svg>
        <a
          href="/demo"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/demo');
          }}
          className="relative inline-flex min-h-14 items-center rounded-full bg-[var(--g-blue)] px-8 py-4 text-lg font-semibold text-[var(--on-accent)] no-underline shadow-sm transition-colors hover:bg-[var(--g-blue-ink)]"
        >
          {t.home.footer.ctaVoice}
        </a>
      </div>
    </section>
  );
}

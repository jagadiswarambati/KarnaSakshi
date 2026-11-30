import { Lockup } from '../brand/Lockup.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';

interface FooterCtaProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

/**
 * Section 8 CTA block rendered inside <main>.
 */
export function FooterCta({ t, lang, onNavigate }: FooterCtaProps) {
  return (
    <section
      aria-labelledby="footer-cta-heading"
      lang={lang}
      className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-16 text-center"
    >
      <h2
        id="footer-cta-heading"
        className="font-bold text-[var(--paper)]"
        style={{ fontSize: 'var(--step-3)' }}
      >
        {t.home.footer.heading}
      </h2>

      <div className="relative inline-flex items-center justify-center p-6">
        <svg
          viewBox="0 0 260 120"
          className="pointer-events-none absolute inset-0 h-full w-full"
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
            stroke="#FF8F1F"
            strokeWidth="2"
            strokeOpacity="0.6"
            strokeDasharray="8 6"
          />
        </svg>
        <a
          href="/demo"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/demo');
          }}
          className="relative inline-flex min-h-14 items-center rounded-full bg-[var(--saffron)] px-8 py-4 text-lg font-bold text-[var(--ink)] no-underline hover:opacity-95"
        >
          {t.home.footer.ctaVoice}
        </a>
      </div>
    </section>
  );
}

/**
 * Semantic page footer landmark with lockup, simulated-alerts notice, and repo link.
 */
export function SiteFooter({ t, lang }: { t: Catalogue; lang: Lang }) {
  return (
    <footer
      lang={lang}
      className="border-t border-[var(--surface-border-color)] bg-[var(--surface)] px-4 py-10 pb-24"
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
        <Lockup size="sm" />
        <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--muted)]">
          <span>{t.home.footer.note}</span>
          <a
            href="#"
            className="inline-flex min-h-12 items-center text-[var(--paper)] underline"
          >
            {t.home.footer.repoLink}
          </a>
        </div>
      </div>
    </footer>
  );
}

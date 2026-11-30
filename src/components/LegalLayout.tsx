import { ArrowLeft, ArrowRight, FileText, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSettings } from '../engine/settings.tsx';
import type { Catalogue } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';

interface LegalDoc {
  tag: string;
  title: string;
  lead: string;
  factsTitle: string;
  facts: ReadonlyArray<{ label: string; value: string }>;
  sections: ReadonlyArray<{ id: string; heading: string; body: string }>;
}

interface LegalLayoutProps {
  t: Catalogue;
  lang: 'en' | 'hi';
  doc: LegalDoc;
  kind: 'privacy' | 'terms';
  crossLink: { label: string; route: AppRoute };
  onNavigate: (to: AppRoute) => void;
}

const ACCENT_STRIPE_COLORS = [
  'border-l-[var(--g-blue)]',
  'border-l-[var(--g-green)]',
  'border-l-[var(--g-yellow)]',
  'border-l-[var(--g-red)]',
] as const;

const DOT_COLORS = [
  'bg-[var(--g-blue)]',
  'bg-[var(--g-green)]',
  'bg-[var(--g-yellow)]',
  'bg-[var(--g-red)]',
] as const;

/** Shared pure-white editorial layout for Privacy Policy and Terms & Conditions pages. */
export function LegalLayout({
  t,
  lang,
  doc,
  kind,
  crossLink,
  onNavigate,
}: LegalLayoutProps) {
  const { calm } = useSettings();
  const [activeId, setActiveId] = useState<string>(doc.sections[0]?.id ?? '');

  useEffect(() => {
    setActiveId(doc.sections[0]?.id ?? '');
  }, [doc.sections, kind]);

  const navigateAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    to: AppRoute,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(to);
  };

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    e.preventDefault();
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      el.focus({ preventScroll: true });
    }
  };

  const Icon = kind === 'privacy' ? ShieldCheck : FileText;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      lang={lang}
      className="relative mx-auto max-w-5xl px-4 pb-20 pt-10 focus:outline-none sm:px-6 sm:pt-14"
    >
      <header className="border-b border-[var(--border)] pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--muted)]">
          <Icon className="h-4 w-4 text-[var(--g-blue)]" aria-hidden="true" />
          <span>{doc.tag}</span>
        </div>

        <h1 className="font-display mt-5 text-[var(--step-4)] font-semibold tracking-tight text-[var(--text)]">
          {doc.title}
        </h1>

        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[var(--muted)]">
          {doc.lead}
        </p>

        <p className="mt-3 text-sm text-[var(--muted)]">
          {t.legal.common.effectiveNote}
        </p>
      </header>

      <section aria-label={doc.factsTitle} className="mt-8">
        <h2 className="text-sm font-semibold text-[var(--text)]">
          {doc.factsTitle}
        </h2>
        <dl className="mt-3 grid gap-px overflow-hidden rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--border)] md:grid-cols-3">
          {doc.facts.map((fact, idx) => {
            const dotClass = DOT_COLORS[idx % DOT_COLORS.length] ?? 'bg-[var(--g-blue)]';
            return (
              <div key={fact.label} className="bg-[var(--surface)] p-5">
                <dt className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                  <span
                    aria-hidden="true"
                    className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`}
                  />
                  <span>{fact.label}</span>
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {fact.value}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="space-y-6">
          {doc.sections.map((section, idx) => {
            const stripe =
              ACCENT_STRIPE_COLORS[idx % ACCENT_STRIPE_COLORS.length] ??
              'border-l-[var(--g-blue)]';
            return (
              <section
                key={section.id}
                id={section.id}
                tabIndex={-1}
                aria-labelledby={`${section.id}-title`}
                onFocus={() => setActiveId(section.id)}
                className={`border-b border-l-4 border-[var(--border)] ${stripe} bg-[var(--bg)] py-5 pl-5 pr-2 focus:outline-none`}
              >
                <h2
                  id={`${section.id}-title`}
                  className="font-display text-xl font-semibold text-[var(--text)]"
                >
                  {section.heading}
                </h2>
                <p className="mt-2.5 max-w-prose text-base leading-relaxed text-[var(--muted)]">
                  {section.body}
                </p>
              </section>
            );
          })}

          <div className="flex flex-wrap items-center gap-3 pt-6">
            <a
              href="/demo"
              onClick={(e) => navigateAnchor(e, '/demo')}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--g-blue)] px-6 py-3 text-sm font-semibold text-[var(--on-accent)] no-underline shadow-sm hover:bg-[var(--g-blue-ink)]"
            >
              <span>{t.legal.common.openDemo}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="/"
              onClick={(e) => navigateAnchor(e, '/')}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-3 text-sm font-semibold text-[var(--text)] no-underline hover:bg-[var(--surface)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.legal.common.backHome}</span>
            </a>

            <a
              href={crossLink.route}
              onClick={(e) => navigateAnchor(e, crossLink.route)}
              className="inline-flex min-h-12 items-center px-3 py-2 text-sm font-semibold text-[var(--g-blue-ink)] underline underline-offset-4 hover:text-[var(--g-blue)]"
            >
              {crossLink.label}
            </a>
          </div>
        </div>

        <aside className="order-first lg:order-last lg:sticky lg:top-24 lg:max-h-[calc(100vh-11rem)] lg:self-start lg:overflow-y-auto">
          <nav
            aria-label={t.legal.common.tocHeading}
            className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3"
          >
            <p className="px-2.5 py-1.5 text-sm font-semibold text-[var(--text)]">
              {t.legal.common.tocHeading}
            </p>
            <ul className="mt-1 space-y-1">
              {doc.sections.map((section) => {
                const isActive = activeId === section.id;
                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      onClick={(e) => scrollToSection(e, section.id)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`flex min-h-12 items-center rounded-[var(--r-sm)] px-2.5 py-2 text-sm no-underline transition-colors ${
                        isActive
                          ? 'bg-[var(--g-blue-soft)] font-semibold text-[var(--g-blue-ink)]'
                          : 'text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--text)]'
                      }`}
                    >
                      {section.heading}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
      </div>
    </main>
  );
}

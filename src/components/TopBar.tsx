import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Lockup } from '../brand/Lockup.tsx';
import { useSettings } from '../engine/settings.tsx';
import { getCatalogue } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';
import { useAnnounce } from './LiveRegion.tsx';
import { Toggle } from './Toggle.tsx';

interface TopBarProps {
  route: AppRoute;
  onNavigate: (to: AppRoute) => void;
  t: ReturnType<typeof getCatalogue>;
}

/**
 * Compact, responsive top bar with architectural 4-color accent hairline,
 * route navigation (/, /demo, /privacy, /terms), and accessibility toggles.
 */
export function TopBar({ route, onNavigate, t }: TopBarProps) {
  const { lang, toggleLang, calm, toggleCalm, mute, toggleMute, highContrast, toggleHighContrast } =
    useSettings();
  const announce = useAnnounce();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navigateAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    to: AppRoute,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(to);
  };

  const navLinkClass = (active: boolean) =>
    `inline-flex min-h-12 items-center whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium no-underline transition-colors ${
      active
        ? 'bg-[var(--g-blue-soft)] font-semibold text-[var(--g-blue-ink)]'
        : 'text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]'
    }`;

  const primaryCtaTarget: AppRoute = route === '/demo' ? '/' : '/demo';
  const primaryCtaLabel = route === '/demo' ? t.nav.home : t.nav.demo;

  return (
    <header
      className="relative z-30 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm min-[900px]:sticky min-[900px]:top-0"
      lang={lang}
    >
      <div aria-hidden="true" className="grid h-[3px] w-full grid-cols-4">
        <span className="bg-[var(--g-blue)]" />
        <span className="bg-[var(--g-red)]" />
        <span className="bg-[var(--g-yellow)]" />
        <span className="bg-[var(--g-green)]" />
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <a
          href="/"
          onClick={(e) => navigateAnchor(e, '/')}
          className="inline-flex min-h-12 items-center rounded-[var(--r-sm)] px-1 no-underline"
        >
          <Lockup size="sm" />
        </a>

        <nav
          aria-label={t.nav.primaryLabel}
          className="hidden flex-wrap items-center gap-1 xl:flex"
        >
          <a
            href="/"
            onClick={(e) => navigateAnchor(e, '/')}
            aria-current={route === '/' ? 'page' : undefined}
            className={navLinkClass(route === '/')}
          >
            {t.nav.home}
          </a>
          <a
            href="/history"
            onClick={(e) => navigateAnchor(e, '/history')}
            aria-current={route === '/history' ? 'page' : undefined}
            className={navLinkClass(route === '/history')}
          >
            {t.nav.historyShort}
          </a>
          <a
            href="/privacy"
            onClick={(e) => navigateAnchor(e, '/privacy')}
            aria-current={route === '/privacy' ? 'page' : undefined}
            className={navLinkClass(route === '/privacy')}
          >
            {t.nav.privacyShort}
          </a>
          <a
            href="/terms"
            onClick={(e) => navigateAnchor(e, '/terms')}
            aria-current={route === '/terms' ? 'page' : undefined}
            className={navLinkClass(route === '/terms')}
          >
            {t.nav.termsShort}
          </a>
          <a
            href="/demo"
            onClick={(e) => navigateAnchor(e, '/demo')}
            aria-current={route === '/demo' ? 'page' : undefined}
            className={`inline-flex min-h-12 items-center rounded-full px-4 py-2 text-sm font-semibold no-underline transition-colors ${
              route === '/demo'
                ? 'bg-[var(--g-blue-ink)] text-[var(--on-accent)]'
                : 'bg-[var(--g-blue)] text-[var(--on-accent)] hover:bg-[var(--g-blue-ink)]'
            }`}
          >
            {t.nav.demo}
          </a>

          <span aria-hidden="true" className="mx-1 h-6 w-px bg-[var(--border)]" />

          <Toggle
            pressed={calm}
            onToggle={() => {
              toggleCalm();
              announce(`${t.settings.calmMode}: ${!calm ? t.settings.on : t.settings.off}`);
            }}
            label={t.settings.calmMode}
            className="px-3"
          />

          <Toggle
            pressed={!mute}
            onToggle={() => {
              toggleMute();
              announce(`${t.settings.sound}: ${mute ? t.settings.on : t.settings.off}`);
            }}
            label={`${t.settings.sound}: ${mute ? t.settings.off : t.settings.on}`}
            className="px-3"
          />

          <Toggle
            pressed={highContrast}
            onToggle={() => {
              toggleHighContrast();
              announce(`${t.settings.highContrast}: ${!highContrast ? t.settings.on : t.settings.off}`);
            }}
            label={t.settings.highContrast}
            className="px-3"
          />

          <button
            type="button"
            onClick={() => {
              const nextLang = lang === 'en' ? 'hi' : 'en';
              toggleLang();
              announce(getCatalogue(nextLang).nav.langChanged);
            }}
            lang={lang === 'en' ? 'hi' : 'en'}
            className="min-h-12 min-w-12 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--muted)] hover:bg-[var(--surface)]"
          >
            {t.nav.langToggle}
          </button>
        </nav>

        <div className="flex flex-wrap items-center gap-2 xl:hidden">
          <a
            href={primaryCtaTarget}
            onClick={(e) => navigateAnchor(e, primaryCtaTarget)}
            className="inline-flex min-h-12 items-center rounded-full bg-[var(--g-blue)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)] no-underline hover:bg-[var(--g-blue-ink)]"
          >
            {primaryCtaLabel}
          </a>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={t.nav.menuToggle}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-12 min-w-12 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text)] hover:border-[var(--muted)]"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{t.nav.menuToggle}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label={t.nav.primaryLabel}
          className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 xl:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <a
                href="/"
                onClick={(e) => navigateAnchor(e, '/')}
                aria-current={route === '/' ? 'page' : undefined}
                className={navLinkClass(route === '/')}
              >
                {t.nav.home}
              </a>
              <a
                href="/demo"
                onClick={(e) => navigateAnchor(e, '/demo')}
                aria-current={route === '/demo' ? 'page' : undefined}
                className={navLinkClass(route === '/demo')}
              >
                {t.nav.demo}
              </a>
              <a
                href="/history"
                onClick={(e) => navigateAnchor(e, '/history')}
                aria-current={route === '/history' ? 'page' : undefined}
                className={navLinkClass(route === '/history')}
              >
                {t.nav.history}
              </a>
              <a
                href="/privacy"
                onClick={(e) => navigateAnchor(e, '/privacy')}
                aria-current={route === '/privacy' ? 'page' : undefined}
                className={navLinkClass(route === '/privacy')}
              >
                {t.nav.privacy}
              </a>
              <a
                href="/terms"
                onClick={(e) => navigateAnchor(e, '/terms')}
                aria-current={route === '/terms' ? 'page' : undefined}
                className={navLinkClass(route === '/terms')}
              >
                {t.nav.terms}
              </a>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
              <Toggle
                pressed={calm}
                onToggle={() => {
                  toggleCalm();
                  announce(`${t.settings.calmMode}: ${!calm ? t.settings.on : t.settings.off}`);
                }}
                label={t.settings.calmMode}
              />
              <Toggle
                pressed={!mute}
                onToggle={() => {
                  toggleMute();
                  announce(`${t.settings.sound}: ${mute ? t.settings.on : t.settings.off}`);
                }}
                label={`${t.settings.sound}: ${mute ? t.settings.off : t.settings.on}`}
              />
              <Toggle
                pressed={highContrast}
                onToggle={() => {
                  toggleHighContrast();
                  announce(`${t.settings.highContrast}: ${!highContrast ? t.settings.on : t.settings.off}`);
                }}
                label={t.settings.highContrast}
              />
              <button
                type="button"
                onClick={() => {
                  const nextLang = lang === 'en' ? 'hi' : 'en';
                  toggleLang();
                  announce(getCatalogue(nextLang).nav.langChanged);
                }}
                lang={lang === 'en' ? 'hi' : 'en'}
                className="min-h-12 min-w-12 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold text-[var(--text)] hover:border-[var(--muted)]"
              >
                {t.nav.langToggle}
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

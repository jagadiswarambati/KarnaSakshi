import { Lockup } from '../brand/Lockup.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';

interface SiteFooterProps {
  route: AppRoute;
  onNavigate: (to: AppRoute) => void;
  t: Catalogue;
  lang: Lang;
}

/**
 * Shared responsive page footer rendered across all routes with links to
 * Story home, Live demo, Privacy Policy, Terms & Conditions, and source repository.
 */
export function SiteFooter({ route, onNavigate, t, lang }: SiteFooterProps) {
  const linkClass = (active: boolean) =>
    `inline-flex min-h-12 items-center rounded-[var(--r-sm)] px-2 text-sm no-underline transition-colors ${
      active
        ? 'font-semibold text-[var(--g-blue-ink)] underline underline-offset-4'
        : 'text-[var(--muted)] hover:text-[var(--text)] hover:underline underline-offset-4'
    }`;

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, to: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(to);
  };

  return (
    <footer
      lang={lang}
      className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-8 pb-24 min-[900px]:pb-10"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between min-[900px]:pl-72 min-[1900px]:pl-4">
        <div className="space-y-1.5">
          <Lockup size="sm" />
          <p className="text-xs leading-relaxed text-[var(--muted)]">
            {t.home.footer.disclaimer}
          </p>
        </div>

        <nav aria-label={t.nav.footerLabel} className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            aria-current={route === '/' ? 'page' : undefined}
            className={linkClass(route === '/')}
          >
            {t.home.footer.homeLink}
          </a>
          <a
            href="/demo"
            onClick={(e) => handleNav(e, '/demo')}
            aria-current={route === '/demo' ? 'page' : undefined}
            className={linkClass(route === '/demo')}
          >
            {t.home.footer.demoLink}
          </a>
          <a
            href="/history"
            onClick={(e) => handleNav(e, '/history')}
            aria-current={route === '/history' ? 'page' : undefined}
            className={linkClass(route === '/history')}
          >
            {t.home.footer.historyLink}
          </a>
          <a
            href="/privacy"
            onClick={(e) => handleNav(e, '/privacy')}
            aria-current={route === '/privacy' ? 'page' : undefined}
            className={linkClass(route === '/privacy')}
          >
            {t.home.footer.privacyLink}
          </a>
          <a
            href="/terms"
            onClick={(e) => handleNav(e, '/terms')}
            aria-current={route === '/terms' ? 'page' : undefined}
            className={linkClass(route === '/terms')}
          >
            {t.home.footer.termsLink}
          </a>
          <a
            href="https://github.com/jagadiswarambati/KarnaSakshi"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass(false)}
          >
            {t.home.footer.repoLink}
          </a>
        </nav>
      </div>
    </footer>
  );
}

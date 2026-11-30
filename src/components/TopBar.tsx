import { Lockup } from '../brand/Lockup.tsx';
import { useSettings } from '../engine/settings.tsx';
import { getCatalogue } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';
import { Toggle } from './Toggle.tsx';
import { useAnnounce } from './LiveRegion.tsx';

interface TopBarProps {
  route: AppRoute;
  onNavigate: (to: AppRoute) => void;
  t: ReturnType<typeof getCatalogue>;
}

/**
 * Global top bar: brand lockup, Live demo link, language, Calm, sound, and contrast toggles.
 */
export function TopBar({ route, onNavigate, t }: TopBarProps) {
  const { lang, toggleLang, calm, toggleCalm, mute, toggleMute, highContrast, toggleHighContrast } =
    useSettings();
  const announce = useAnnounce();

  const targetRoute: AppRoute = route === '/' ? '/demo' : '/';
  const targetLabel = route === '/' ? t.nav.demo : t.nav.home;

  return (
    <header className="border-b border-[var(--surface-border-color)] bg-[var(--ink)]" lang={lang}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex min-h-12 items-center rounded-[var(--r-sm)] px-1 no-underline"
        >
          <Lockup size="sm" />
        </a>

        <nav aria-label={t.nav.primaryLabel} className="flex flex-wrap items-center gap-2.5">
          <a
            href={targetRoute}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(targetRoute);
            }}
            className="inline-flex min-h-12 items-center rounded-full border-2 border-[var(--saffron)] px-5 py-2 text-sm font-bold text-[var(--saffron)] no-underline hover:bg-[var(--saffron)] hover:text-[var(--ink)]"
          >
            {targetLabel}
          </a>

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
            className="min-h-12 min-w-12 rounded-full border border-[var(--muted)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--paper)] hover:border-[var(--paper)]"
          >
            {t.nav.langToggle}
          </button>
        </nav>
      </div>
    </header>
  );
}

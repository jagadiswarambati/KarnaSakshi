import { LazyMotion, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { lazy, Suspense } from 'react';
import { Badge } from './components/Badge.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { LiveRegionProvider } from './components/LiveRegion.tsx';
import { SkipLinks } from './components/SkipLinks.tsx';
import { TopBar } from './components/TopBar.tsx';
import { SettingsProvider, useSettings } from './engine/settings.tsx';
import { getCatalogue } from './i18n/index.ts';
import { IntroOverlay } from './motion/IntroOverlay.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { useRoute, type AppRoute } from './router.ts';
import { BackgroundHost } from './three/BackgroundHost.tsx';

const LazyDemoPage = lazy(() => import('./demo/DemoPage.tsx'));

function AppShell() {
  const [route, rawNavigate] = useRoute();
  const { lang, calm } = useSettings();
  const t = getCatalogue(lang);

  const navigate = (to: AppRoute) => rawNavigate(to, { calm });
  const supportsViewTransition =
    typeof document !== 'undefined' &&
    typeof (document as Document & { startViewTransition?: unknown }).startViewTransition ===
      'function';
  const useMotionFade = !calm && !supportsViewTransition;

  return (
    <div className="relative min-h-screen bg-transparent text-[var(--paper)]">
      <BackgroundHost />
      {route === '/' && <IntroOverlay t={t} />}
      <SkipLinks t={t} lang={lang} onNavigate={navigate} />
      <Badge text={t.badge.simulated} lang={lang} />
      <TopBar route={route} onNavigate={navigate} t={t} />
      <m.div
        key={route}
        initial={useMotionFade ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        {route === '/demo' ? (
          <ErrorBoundary
            fallback={
              <main id="main-content" tabIndex={-1} className="mx-auto max-w-3xl space-y-4 px-4 py-12" lang={lang}>
                <p role="alert" className="rounded-[var(--r-md)] border-2 border-[var(--honey)] bg-[var(--surface)] p-5 text-[var(--paper)]">
                  {t.errors.chunkFailed}
                </p>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/');
                  }}
                  className="inline-flex min-h-12 items-center rounded-full border border-[var(--muted)] px-5 py-2 font-semibold text-[var(--paper)] no-underline"
                >
                  {t.nav.home}
                </a>
              </main>
            }
          >
            <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8 text-sm text-[var(--muted)]">{t.nav.demo}</div>}>
              <LazyDemoPage t={t} lang={lang} onNavigate={navigate} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <HomePage t={t} lang={lang} onNavigate={navigate} />
        )}
      </m.div>
    </div>
  );
}

/**
 * Root application component providing LazyMotion, settings, live announcements,
 * background shader host, and History API routing.
 */
export function App() {
  return (
    <LazyMotion features={domAnimation}>
      <SettingsProvider>
        <LiveRegionProvider>
          <AppShell />
        </LiveRegionProvider>
      </SettingsProvider>
    </LazyMotion>
  );
}

export default App;

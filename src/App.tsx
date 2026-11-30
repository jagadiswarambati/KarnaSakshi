import { useEffect, useRef } from 'react';
import { LazyMotion, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { Badge } from './components/Badge.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { LiveRegionProvider } from './components/LiveRegion.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { SkipLinks } from './components/SkipLinks.tsx';
import { TopBar } from './components/TopBar.tsx';
import { DemoPage } from './demo/DemoPage.tsx';
import { SettingsProvider, useSettings } from './engine/settings.tsx';
import { getCatalogue } from './i18n/index.ts';
import { IntroOverlay } from './motion/IntroOverlay.tsx';
import { HomePage } from './pages/HomePage.tsx';
import HistoryPage from './pages/HistoryPage.tsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.tsx';
import TermsPage from './pages/TermsPage.tsx';
import { useRoute, type AppRoute } from './router.ts';
import { BackgroundHost } from './three/BackgroundHost.tsx';

function RouteErrorFallback({
  t,
  lang,
  onNavigate,
}: {
  t: ReturnType<typeof getCatalogue>;
  lang: 'en' | 'hi';
  onNavigate: (to: AppRoute) => void;
}) {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-3xl space-y-4 px-4 py-12" lang={lang}>
      <p role="alert" className="rounded-[var(--r-md)] border-2 border-[var(--g-red)] bg-[var(--g-red-soft)] p-5 text-[var(--text)]">
        {t.errors.chunkFailed}
      </p>
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/');
        }}
        className="inline-flex min-h-12 items-center rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2 font-semibold text-[var(--text)] no-underline hover:bg-[var(--surface)]"
      >
        {t.nav.home}
      </a>
    </main>
  );
}

function AppShell() {
  const [route, rawNavigate] = useRoute();
  const { lang, calm } = useSettings();
  const t = getCatalogue(lang);
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    isFirstRenderRef.current = false;
  }, []);

  const navigate = (to: AppRoute) => rawNavigate(to, { calm });
  const supportsViewTransition =
    typeof document !== 'undefined' &&
    typeof (document as Document & { startViewTransition?: unknown }).startViewTransition ===
      'function';
  const useMotionFade = !calm && !supportsViewTransition && !isFirstRenderRef.current;

  const renderRoute = () => {
    if (route === '/demo') {
      return (
        <ErrorBoundary fallback={<RouteErrorFallback t={t} lang={lang} onNavigate={navigate} />}>
          <DemoPage t={t} lang={lang} onNavigate={navigate} />
        </ErrorBoundary>
      );
    }
    if (route === '/history') {
      return (
        <ErrorBoundary fallback={<RouteErrorFallback t={t} lang={lang} onNavigate={navigate} />}>
          <HistoryPage t={t} lang={lang} onNavigate={navigate} />
        </ErrorBoundary>
      );
    }
    if (route === '/privacy') {
      return (
        <ErrorBoundary fallback={<RouteErrorFallback t={t} lang={lang} onNavigate={navigate} />}>
          <PrivacyPolicyPage t={t} lang={lang} onNavigate={navigate} />
        </ErrorBoundary>
      );
    }
    if (route === '/terms') {
      return (
        <ErrorBoundary fallback={<RouteErrorFallback t={t} lang={lang} onNavigate={navigate} />}>
          <TermsPage t={t} lang={lang} onNavigate={navigate} />
        </ErrorBoundary>
      );
    }
    return <HomePage t={t} lang={lang} onNavigate={navigate} />;
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-transparent text-[var(--text)]">
      <BackgroundHost />
      {route === '/' && <IntroOverlay t={t} />}
      <SkipLinks t={t} lang={lang} onNavigate={navigate} />
      <Badge text={t.badge.simulated} lang={lang} />
      <TopBar route={route} onNavigate={navigate} t={t} />
      <m.div
        key={route}
        className="flex-1"
        initial={useMotionFade ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        {renderRoute()}
      </m.div>
      <SiteFooter route={route} onNavigate={navigate} t={t} lang={lang} />
    </div>
  );
}

/**
 * Root application component providing LazyMotion, settings, live announcements,
 * background shader host, History API routing, and shared footer.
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

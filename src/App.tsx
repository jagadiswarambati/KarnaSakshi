import { Badge } from './components/Badge.tsx';
import { LiveRegionProvider } from './components/LiveRegion.tsx';
import { SkipLinks } from './components/SkipLinks.tsx';
import { TopBar } from './components/TopBar.tsx';
import { SettingsProvider, useSettings } from './engine/settings.tsx';
import { getCatalogue } from './i18n/index.ts';
import { DemoPage } from './pages/DemoPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { useRoute } from './router.ts';

function AppShell() {
  const [route, navigate] = useRoute();
  const { lang } = useSettings();
  const t = getCatalogue(lang);

  return (
    <div className="min-h-screen bg-[var(--ink)] text-[var(--paper)]">
      <SkipLinks t={t} lang={lang} onNavigate={navigate} />
      <TopBar route={route} onNavigate={navigate} t={t} />
      {route === '/demo' ? (
        <DemoPage t={t} lang={lang} onNavigate={navigate} />
      ) : (
        <HomePage t={t} lang={lang} onNavigate={navigate} />
      )}
      <Badge text={t.badge.simulated} lang={lang} />
    </div>
  );
}

/**
 * Root application component providing settings, live announcements, and History API routing.
 */
export function App() {
  return (
    <SettingsProvider>
      <LiveRegionProvider>
        <AppShell />
      </LiveRegionProvider>
    </SettingsProvider>
  );
}

export default App;

import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';

interface SkipLinksProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

/**
 * Keyboard-first skip links rendered first in DOM order.
 */
export function SkipLinks({ t, lang, onNavigate }: SkipLinksProps) {
  return (
    <div className="skip-links" lang={lang}>
      <a href="#main-content" className="skip-link">
        {t.nav.skipMain}
      </a>
      <a
        href="/demo"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/demo');
          const el = document.getElementById('main-content');
          el?.focus();
        }}
        className="skip-link"
      >
        {t.nav.skipDemo}
      </a>
    </div>
  );
}

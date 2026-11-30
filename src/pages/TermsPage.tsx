import { LegalLayout } from '../components/LegalLayout.tsx';
import type { Catalogue } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';

interface TermsPageProps {
  t: Catalogue;
  lang: 'en' | 'hi';
  onNavigate: (to: AppRoute) => void;
}

/** Dedicated Terms & Conditions route detailing prototype boundaries, explicit save rules, and links. */
export default function TermsPage({
  t,
  lang,
  onNavigate,
}: TermsPageProps) {
  return (
    <LegalLayout
      t={t}
      lang={lang}
      doc={t.legal.terms}
      kind="terms"
      crossLink={{ label: t.legal.common.crossToPrivacy, route: '/privacy' }}
      onNavigate={onNavigate}
    />
  );
}

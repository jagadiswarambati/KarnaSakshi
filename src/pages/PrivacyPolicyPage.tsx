import { LegalLayout } from '../components/LegalLayout.tsx';
import type { Catalogue } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';

interface PrivacyPolicyPageProps {
  t: Catalogue;
  lang: 'en' | 'hi';
  onNavigate: (to: AppRoute) => void;
}

/** Dedicated Privacy Policy route detailing simulated alerts and on-device storage rules. */
export default function PrivacyPolicyPage({
  t,
  lang,
  onNavigate,
}: PrivacyPolicyPageProps) {
  return (
    <LegalLayout
      t={t}
      lang={lang}
      doc={t.legal.privacy}
      kind="privacy"
      crossLink={{ label: t.legal.common.crossToTerms, route: '/terms' }}
      onNavigate={onNavigate}
    />
  );
}

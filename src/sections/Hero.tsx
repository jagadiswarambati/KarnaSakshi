import { Volume2 } from 'lucide-react';
import { useState } from 'react';
import { useSettings } from '../engine/settings.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { AppRoute } from '../router.ts';
import type { VoiceOrbState } from '../three/orbTypes.ts';
import { VoiceOrb } from '../three/VoiceOrb.tsx';

interface HeroProps {
  t: Catalogue;
  lang: Lang;
  onNavigate: (to: AppRoute) => void;
}

const TONE_TO_ORB: Record<string, VoiceOrbState> = {
  match: 'saved',
  less: 'confirm-waiting',
  request: 'listening',
};

const TONE_BADGE_CLASSES: Record<string, string> = {
  match: 'border-[var(--g-green)] bg-[var(--g-green-soft)] text-[var(--g-green-ink)]',
  less: 'border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] text-[var(--g-yellow-ink)]',
  request: 'border-[var(--g-red)] bg-[var(--g-red-soft)] text-[var(--g-red-ink)]',
};

/**
 * Section 1: Pure-white editorial Hero (above the fold) with LCP-safe VoiceOrb,
 * Google-palette action buttons, and an interactive simulated query previewer.
 */
export function Hero({ t, lang, onNavigate }: HeroProps) {
  const { calm, highContrast } = useSettings();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const activeSample =
    selectedIdx !== null ? t.heroPreview.samples[selectedIdx] ?? null : null;
  const orbState: VoiceOrbState = activeSample
    ? (TONE_TO_ORB[activeSample.tone] ?? 'speaking')
    : 'idle';

  const badgeToneClass = activeSample
    ? (TONE_BADGE_CLASSES[activeSample.tone] ??
      'border-[var(--g-blue)] bg-[var(--g-blue-soft)] text-[var(--g-blue-ink)]')
    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]';

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      lang={lang}
      className="mx-auto flex min-h-[calc(100svh-5rem)] max-w-6xl flex-col justify-center gap-10 px-4 py-10 sm:py-14"
    >
      <div className="grid items-center gap-10 md:grid-cols-12">
        <div className="space-y-6 md:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--muted)]">
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-[var(--g-blue)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--g-red)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--g-yellow)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--g-green)]" />
            </span>
            <span>{t.badge.simulated}</span>
          </div>

          <h1
            id="hero-heading"
            className="font-bold tracking-tight text-[var(--text)]"
            style={{ fontSize: 'var(--step-4)' }}
          >
            {t.home.heading}
          </h1>

          <p
            className="max-w-[60ch] leading-relaxed text-[var(--muted)]"
            style={{ fontSize: 'var(--step-1)' }}
          >
            {t.home.lead}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="/demo"
              data-magnetic
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/demo');
              }}
              className="inline-flex min-h-12 items-center rounded-full bg-[var(--g-blue)] px-6 py-3 font-semibold text-[var(--on-accent)] no-underline shadow-sm transition-colors hover:bg-[var(--g-blue-ink)]"
            >
              {t.home.ctaDemo}
            </a>

            <a
              href="#moment"
              data-magnetic
              className="inline-flex min-h-12 items-center rounded-full border border-[var(--border)] bg-[var(--bg)] px-6 py-3 font-semibold text-[var(--text)] no-underline transition-colors hover:border-[var(--muted)] hover:bg-[var(--surface)]"
            >
              {t.home.ctaScene}
            </a>

            <a
              href="/demo"
              data-magnetic
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/demo');
              }}
              className="inline-flex min-h-12 items-center rounded-full border border-[var(--g-green)] bg-[var(--g-green-soft)] px-6 py-3 font-semibold text-[var(--g-green-ink)] no-underline transition-opacity hover:opacity-90"
            >
              {t.home.ctaVoice}
            </a>
          </div>

          <div className="border-t border-[var(--border)] pt-5">
            <p className="text-sm font-semibold text-[var(--text)]">
              {t.heroPreview.note}
            </p>
            <div
              role="group"
              aria-label={t.heroPreview.label}
              className="mt-3 flex flex-wrap gap-2"
            >
              {t.heroPreview.samples.map((sample, idx) => {
                const pressed = selectedIdx === idx;
                return (
                  <button
                    key={sample.phrase}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setSelectedIdx((prev) => (prev === idx ? null : idx))}
                    className={`min-h-12 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                      pressed
                        ? 'border-[var(--g-blue)] bg-[var(--g-blue-soft)] text-[var(--g-blue-ink)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--muted)] hover:bg-[var(--bg)]'
                    }`}
                  >
                    “{sample.phrase}”
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="ks-hero-orb flex flex-col items-center gap-4 md:col-span-5">
          <div
            className={`relative flex flex-col items-center rounded-[var(--r-xl)] border border-[var(--border)] bg-[var(--surface)] px-6 py-7 ${
              calm ? '' : 'ks-float-gentle'
            }`}
          >
            <VoiceOrb
              state={orbState}
              calm={calm}
              highContrast={highContrast}
              sizePx={220}
              statusLabels={t.demo.orbStates}
            />

            <div
              role="status"
              aria-live="polite"
              className={`mt-4 inline-flex min-h-12 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${badgeToneClass}`}
            >
              <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {activeSample
                  ? activeSample.outcome
                  : t.demo.orbStates.idle}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

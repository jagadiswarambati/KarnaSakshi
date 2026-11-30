import { useSettings } from '../engine/settings.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';
import type { VoiceOrbState } from '../three/orbTypes.ts';
import { VoiceOrb } from '../three/VoiceOrb.tsx';

interface MomentProps {
  t: Catalogue;
  lang: Lang;
  activeStep: number;
  onSelectStep: (index: number) => void;
}

const STEP_ORB_STATES: VoiceOrbState[] = [
  'listening',
  'thinking',
  'speaking',
  'confirm-waiting',
  'saved',
];

/**
 * Section 3: The 5-second moment (#moment), explicitly numbered 1 to 5.
 * Wide screens scroll horizontally via GSAP; narrow/reduced stack vertically.
 * Includes keyboard-accessible Previous/Next buttons and a Skip link.
 */
export function Moment({ t, lang, activeStep, onSelectStep }: MomentProps) {
  const { calm, highContrast } = useSettings();
  const orbState = STEP_ORB_STATES[activeStep] ?? 'idle';

  return (
    <section
      id="moment"
      aria-labelledby="moment-heading"
      lang={lang}
      className="mx-auto max-w-5xl space-y-6 overflow-x-clip px-4 py-16"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2
          id="moment-heading"
          className="font-bold text-[var(--paper)]"
          style={{ fontSize: 'var(--step-3)' }}
        >
          {t.home.moment.heading}
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={activeStep <= 0}
            onClick={() => onSelectStep(activeStep - 1)}
            className="min-h-12 rounded-full border border-[var(--muted)] px-4 py-2 text-sm font-semibold text-[var(--paper)] disabled:opacity-40"
          >
            {t.home.moment.prevBtn}
          </button>
          <button
            type="button"
            disabled={activeStep >= 4}
            onClick={() => onSelectStep(activeStep + 1)}
            className="min-h-12 rounded-full border border-[var(--muted)] px-4 py-2 text-sm font-semibold text-[var(--paper)] disabled:opacity-40"
          >
            {t.home.moment.nextBtn}
          </button>
          <a
            href="#privacy"
            className="inline-flex min-h-12 items-center text-sm font-semibold text-[var(--muted)] underline hover:text-[var(--paper)]"
          >
            {t.home.moment.skipLink}
          </a>
        </div>
      </div>

      <div className="flex justify-center">
        <VoiceOrb
          state={orbState}
          calm={calm}
          highContrast={highContrast}
          sizePx={136}
          statusLabels={t.demo.orbStates}
        />
      </div>

      <ol className="ks-moment-track flex flex-col gap-4 min-[900px]:flex-row min-[900px]:flex-nowrap">
        {t.home.moment.steps.map((step, idx) => {
          const isEarStep = idx === 2;
          const isActive = idx === activeStep;
          const accent =
            idx === 0
              ? 'border-[var(--saffron)]'
              : idx === 3
                ? 'border-[var(--honey)]'
                : idx === 4
                  ? 'border-[var(--teal)]'
                  : 'border-[var(--surface-border-color)]';

          return (
            <li
              key={step.num}
              className={`ks-moment-step flex shrink-0 flex-col justify-between gap-3 rounded-[var(--r-md)] border-2 bg-[var(--surface)] p-5 min-[900px]:w-full ${accent} ${
                isActive ? 'ring-2 ring-[var(--saffron)]' : ''
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ink)] text-sm font-bold text-[var(--saffron)]">
                    {step.num}
                  </span>
                  <span className="text-xs font-semibold text-[var(--muted)]">
                    {step.detail}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[var(--paper)]">
                  {step.title}
                </h3>
                {isEarStep && (
                  <svg
                    viewBox="0 0 120 48"
                    className="h-10 w-full"
                    role="img"
                    aria-label={t.home.moment.earIllustrationLabel}
                  >
                    <path
                      d="M12 24c14-12 28-12 42 0M24 24c10-8 20-8 30 0"
                      stroke="#3DD6C0"
                      strokeWidth="2.5"
                      fill="none"
                      strokeLinecap="round"
                    />
                    <path
                      d="M84 10c-10-3-18 5-17 15 0 8 4 11 6 15 1 4 7 4 9 1"
                      stroke="#FF8F1F"
                      strokeWidth="3.5"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
              <p className="text-base text-[var(--paper)]">{step.caption}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

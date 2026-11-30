import { formatAge, type SanitizedAlert } from '../engine/core.js';
import { SIMULATED_PRESETS, type PresetOption } from '../data/mock-alerts.ts';
import type { Catalogue } from '../i18n/index.ts';

interface AlertFeedProps {
  alerts: ReadonlyArray<SanitizedAlert>;
  ignoredCount: number;
  showFigures: boolean;
  nowMs: number;
  onAddPreset: (preset: PresetOption) => void;
  t: Catalogue;
}

/**
 * Displays simulated phone notifications (text app names only, no brand logos)
 * and a struck-through safety-filter notice for dropped Bank SMS / unknown apps.
 */
export function AlertFeed({
  alerts,
  ignoredCount,
  showFigures,
  nowMs,
  onAddPreset,
  t,
}: AlertFeedProps) {
  return (
    <section aria-labelledby="alerts-heading" className="ks-panel space-y-4 p-5">
      <h2 id="alerts-heading" className="text-lg font-bold text-[var(--text)]">
        {t.demo.alertsTitle}
      </h2>

      <div className="space-y-2">
        <p className="text-sm text-[var(--muted)]">{t.demo.addPreset}:</p>
        <div className="flex flex-col gap-2">
          {SIMULATED_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onAddPreset(preset)}
              className="min-h-12 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-left text-sm font-medium text-[var(--text)] hover:border-[var(--g-blue)] hover:bg-[var(--g-blue-soft)]"
            >
              {t.demo[preset.labelKey]}
            </button>
          ))}
        </div>
      </div>

      {ignoredCount > 0 && (
        <p className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--muted)]">
          <s>{t.demo.ignoredTitle}</s> ({ignoredCount})
        </p>
      )}

      <ul className="space-y-2.5">
        {alerts.map((al) => (
          <li
            key={al.id}
            className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg)] p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[var(--text)]">{al.app}</span>
                <span className="rounded-[var(--r-sm)] border border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--g-yellow-ink)]">
                  {t.demo.simulatedTag}
                </span>
              </div>
              <span className="font-bold text-[var(--g-blue-ink)]">
                {showFigures ? (
                  `₹${al.amount}`
                ) : (
                  <span aria-label={t.demo.amountHidden}>{t.demo.maskedPlaceholder}</span>
                )}
              </span>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {al.kind === 'request' ? t.demo.kindRequest : t.demo.kindReceived} ·{' '}
              {showFigures ? al.payerName : t.demo.amountHidden} ·{' '}
              {formatAge(al.ts, nowMs)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

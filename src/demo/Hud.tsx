import { ChevronDown, ChevronUp, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { Toggle } from '../components/Toggle.tsx';
import type { Catalogue } from '../i18n/index.ts';
import type { MicReading, RecognitionLang } from '../ports.d.ts';

interface HudProps {
  meter: MicReading;
  meterUnavailable: boolean;
  recognitionLang: RecognitionLang;
  confidence: number | null;
  answerStartMs: number | null;
  noisyShopOn: boolean;
  noisyNote: string;
  onToggleNoisyShop: () => void;
  t: Catalogue;
}

/**
 * Collapsible live voice-detection HUD showing prototype-only device telemetry.
 */
export function Hud({
  meter,
  meterUnavailable,
  recognitionLang,
  confidence,
  answerStartMs,
  noisyShopOn,
  noisyNote,
  onToggleNoisyShop,
  t,
}: HudProps) {
  const [open, setOpen] = useState(false);

  const barPct = Math.max(0, Math.min(100, ((meter.levelDb + 90) / 90) * 100));

  return (
    <section aria-label={t.demo.hudTitle} className="ks-panel p-4">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-12 w-full items-center justify-between gap-3 text-left font-semibold text-[var(--text)]"
      >
        <span>{t.demo.hudTitle}</span>
        {open ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
      </button>

      {open && (
        <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-4 text-sm">
          {meterUnavailable ? (
            <p className="rounded-[var(--r-sm)] border border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-3 py-2 font-medium text-[var(--g-yellow-ink)]">
              {t.errors.meter_unavailable}
            </p>
          ) : (
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">{t.demo.hudLevel}</span>
                <span>{meter.levelDb.toFixed(1)} dBFS</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
                <div
                  className="h-full bg-[var(--g-blue)]"
                  style={{ width: `${barPct}%` }}
                />
              </div>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-2">
            <div>
              <dt className="text-[var(--muted)]">{t.demo.hudVad}</dt>
              <dd className="font-semibold">
                {meter.vadState === 'speaking' ? t.demo.hudSpeaking : t.demo.hudSilence}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">{t.demo.hudFloor}</dt>
              <dd className="font-semibold">{meter.floorDb.toFixed(1)} dBFS</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">{t.demo.hudLang}</dt>
              <dd className="font-semibold">{recognitionLang}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">{t.demo.hudConfidence}</dt>
              <dd className="font-semibold">
                {confidence !== null ? confidence.toFixed(2) : t.demo.hudNotReported}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">{t.demo.hudAnswerStart}</dt>
              <dd className="font-semibold">
                {answerStartMs !== null ? `${answerStartMs} ms` : '—'}
              </dd>
            </div>
          </dl>

          <div className="space-y-2 border-t border-[var(--surface-border-color)] pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-semibold">
                <Volume2 size={16} aria-hidden="true" />
                <span>{t.demo.hudNoisyShop}</span>
              </span>
              <Toggle
                pressed={noisyShopOn}
                onToggle={onToggleNoisyShop}
                label={`${t.demo.hudNoisyShop}: ${noisyShopOn ? t.settings.on : t.settings.off}`}
              />
            </div>
            <p className="text-xs text-[var(--muted)]">{t.demo.hudNoisyNote || noisyNote}</p>
          </div>
        </div>
      )}
    </section>
  );
}

import { extractAmounts, parseUtterance } from '../engine/core.js';
import type { Catalogue } from '../i18n/index.ts';
import { maskForAnnouncement } from '../logic/announce.js';

interface TranscriptBoxProps {
  interimText: string;
  finalText: string;
  showFigures: boolean;
  t: Catalogue;
}

/**
 * Displays live interim speech words and final utterance chips (amount + name).
 * Masks digits and names whenever figures are hidden.
 */
export function TranscriptBox({
  interimText,
  finalText,
  showFigures,
  t,
}: TranscriptBoxProps) {
  const parsed = finalText ? parseUtterance(finalText) : null;
  const amounts = finalText ? extractAmounts(finalText) : [];
  const safeLine = finalText
    ? maskForAnnouncement(finalText, showFigures, parsed?.name ?? null)
    : '';
  const safeInterim = interimText
    ? maskForAnnouncement(interimText, showFigures)
    : '';

  return (
    <section
      aria-label={t.demo.transcriptTitle}
      className="ks-panel space-y-2 p-4"
    >
      <h2 className="text-sm font-semibold text-[var(--muted)]">
        {t.demo.transcriptTitle}
      </h2>

      {safeInterim ? (
        <p className="text-base text-[var(--muted)] opacity-80">{safeInterim}</p>
      ) : safeLine ? (
        <div className="space-y-2">
          <p className="text-base font-medium text-[var(--text)]">
            <span className="text-[var(--muted)]">{t.demo.youSaidPrefix} </span>
            {safeLine}
          </p>
          {(amounts.length > 0 || parsed?.name) && (
            <div className="flex flex-wrap gap-2">
              {amounts.map((amt, idx) => (
                <span
                  key={`${amt}-${idx}`}
                  className="inline-flex items-center rounded-[var(--r-sm)] border border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-2.5 py-1 text-sm font-semibold text-[var(--g-yellow-ink)]"
                >
                  {showFigures ? (
                    `₹${amt}`
                  ) : (
                    <span aria-label={t.demo.amountHidden}>
                      {t.demo.maskedPlaceholder}
                    </span>
                  )}
                </span>
              ))}
              {parsed?.name && (
                <span className="inline-flex items-center rounded-[var(--r-sm)] border border-[var(--g-blue)] bg-[var(--g-blue-soft)] px-2.5 py-1 text-sm font-semibold text-[var(--g-blue-ink)]">
                  {showFigures ? parsed.name : t.demo.amountHidden}
                </span>
              )}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-[var(--muted)]">{t.demo.transcriptEmpty}</p>
      )}
    </section>
  );
}

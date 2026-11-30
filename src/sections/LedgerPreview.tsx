import { useState } from 'react';
import type { Catalogue, Lang } from '../i18n/index.ts';

interface LedgerPreviewProps {
  t: Catalogue;
  lang: Lang;
}

/**
 * Section 6: Ledger preview (#ledger) with perforated ruled-paper khata slips,
 * bilingual receipt, and DOM-omitted figure masking until revealed.
 */
export function LedgerPreview({ t, lang }: LedgerPreviewProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section
      id="ledger"
      aria-labelledby="ledger-preview-heading"
      lang={lang}
      className="mx-auto max-w-5xl space-y-8 px-4 py-16"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h2
            id="ledger-preview-heading"
            className="font-bold text-[var(--paper)]"
            style={{ fontSize: 'var(--step-3)' }}
          >
            {t.home.ledgerPreview.heading}
          </h2>
          <p className="max-w-[65ch] text-[var(--muted)]">
            {t.home.ledgerPreview.lead}
          </p>
        </div>

        <button
          type="button"
          aria-pressed={revealed}
          onClick={() => setRevealed((v) => !v)}
          className="min-h-12 rounded-full border-2 border-[var(--honey)] bg-[var(--surface)] px-5 py-2 font-semibold text-[var(--honey)] hover:bg-[var(--honey)] hover:text-[var(--ink)]"
        >
          {revealed ? t.home.ledgerPreview.hideBtn : t.home.ledgerPreview.revealBtn}
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="khata-slip khata-slip-perforated space-y-4 rounded-b-[var(--r-md)] p-6 pt-8">
          <div className="flex items-center justify-between border-b border-[var(--surface-border-color)] pb-2">
            <h3 className="text-lg font-bold text-[var(--paper)]">
              {t.home.ledgerPreview.slipTitle}
            </h3>
            <span className="text-xs font-semibold text-[var(--muted)]">
              {t.badge.simulated}
            </span>
          </div>

          <ul className="space-y-4">
            {t.home.ledgerPreview.entries.map((entry) => (
              <li
                key={entry.name}
                className="flex items-baseline justify-between gap-4 border-b border-[var(--surface)] pb-2"
              >
                <div>
                  <p className="font-bold text-[var(--paper)]">
                    {revealed ? entry.name : t.home.ledgerPreview.hiddenLabel}
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    {revealed ? entry.note : t.home.ledgerPreview.hiddenLabel}
                  </p>
                </div>
                <span className="font-bold text-[var(--honey)]">
                  {revealed ? (
                    entry.amount
                  ) : (
                    <span aria-label={t.home.ledgerPreview.hiddenLabel}>
                      {t.home.ledgerPreview.masked}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ks-panel space-y-3 p-6">
          <h3 className="text-lg font-bold text-[var(--teal)]">
            {t.home.ledgerPreview.receiptHeading}
          </h3>
          {revealed ? (
            <pre className="whitespace-pre-wrap rounded-[var(--r-sm)] border border-[var(--teal)] bg-[var(--ink)] p-4 font-sans text-sm text-[var(--paper)]">
              {t.home.ledgerPreview.receiptBody}
            </pre>
          ) : (
            <p
              aria-label={t.home.ledgerPreview.hiddenLabel}
              className="rounded-[var(--r-sm)] border border-[var(--surface-border-color)] bg-[var(--ink)] p-4 text-sm text-[var(--muted)]"
            >
              {t.home.ledgerPreview.masked} · {t.home.ledgerPreview.hiddenLabel}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

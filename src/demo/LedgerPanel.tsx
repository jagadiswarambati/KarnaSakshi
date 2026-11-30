import { useState } from 'react';
import { totalFor, type LedgerEntry } from '../engine/core.js';
import type { Catalogue } from '../i18n/index.ts';

interface LedgerPanelProps {
  ledger: ReadonlyArray<LedgerEntry>;
  showFigures: boolean;
  onReset: () => void;
  onOpenHistory?: () => void;
  t: Catalogue;
}

/**
 * Customer totals (via engine totalFor) and non-voided entry slips.
 * Figures are never in the DOM when hidden.
 */
export function LedgerPanel({
  ledger,
  showFigures,
  onReset,
  onOpenHistory,
  t,
}: LedgerPanelProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const activeEntries = ledger.filter((e) => !e.voided);

  const customerMap = new Map<string, LedgerEntry[]>();
  for (const entry of activeEntries) {
    const existing = customerMap.get(entry.name) ?? [];
    existing.push(entry);
    customerMap.set(entry.name, existing);
  }
  const customers = Array.from(customerMap.entries());

  const renderAmount = (amount: number) =>
    showFigures ? (
      <span>₹{amount}</span>
    ) : (
      <span aria-label={t.demo.amountHidden}>{t.demo.maskedPlaceholder}</span>
    );

  return (
    <section aria-labelledby="ledger-heading" className="khata-slip space-y-4 rounded-[var(--r-md)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="ledger-heading" className="text-lg font-bold text-[var(--text)]">
          {t.demo.ledgerTitle}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="min-h-12 rounded-full border border-[var(--g-blue)] bg-[var(--g-blue-soft)] px-4 py-1 text-xs font-semibold text-[var(--g-blue-ink)] hover:bg-[var(--g-blue)] hover:text-[var(--on-accent)]"
            >
              {t.nav.history}
            </button>
          )}
          {activeEntries.length > 0 &&
            (confirmingReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmingReset(false);
                  }}
                  className="min-h-12 rounded-full bg-[var(--g-red)] px-4 py-1 text-xs font-bold text-[var(--on-accent)]"
                >
                  {t.demo.resetConfirm}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="min-h-12 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-1 text-xs font-semibold text-[var(--text)]"
                >
                  {t.demo.resetCancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="min-h-12 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-1 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface)]"
              >
                {t.demo.resetLedger}
              </button>
            ))}
        </div>
      </div>

      {customers.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">{t.demo.ledgerEmpty}</p>
      ) : (
        <ul className="space-y-3">
          {customers.map(([name, entries]) => {
            const sum = totalFor(activeEntries, name);
            return (
              <li
                key={name}
                className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] p-3.5"
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-[var(--text)]">
                    {showFigures ? name : t.demo.amountHidden}
                  </span>
                  <span className="text-[var(--g-blue-ink)]">{renderAmount(sum)}</span>
                </div>
                <ul className="mt-2 space-y-1 border-t border-[var(--border)] pt-2 text-sm text-[var(--muted)]">
                  {entries.map((entry) => (
                    <li key={entry.id} className="flex items-center justify-between">
                      <span>{new Date(entry.createdAt).toLocaleTimeString()}</span>
                      <span>{renderAmount(entry.amount)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

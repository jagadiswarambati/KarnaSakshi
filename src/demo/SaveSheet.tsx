import { useEffect, useRef } from 'react';
import { CONFIRM_TIMEOUT_MS, type PendingEntry } from '../engine/core.js';
import type { Catalogue } from '../i18n/index.ts';

interface SaveSheetProps {
  open: boolean;
  pendingEntry: PendingEntry | null;
  confirmMs: number | null;
  confirmStartedAt: number | null;
  nowMs: number;
  showFigures: boolean;
  onHaan: () => void;
  onNahi: () => void;
  returnFocusTo: React.RefObject<HTMLButtonElement | null>;
  t: Catalogue;
}

/**
 * Accessible bottom sheet shown only when the engine enters AWAIT_CONFIRM.
 * Traps focus, handles Enter / Esc, and returns focus to the trigger on close.
 */
export function SaveSheet({
  open,
  pendingEntry,
  confirmMs,
  confirmStartedAt,
  nowMs,
  showFigures,
  onHaan,
  onNahi,
  returnFocusTo,
  t,
}: SaveSheetProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      headingRef.current?.focus();
    } else if (!open && wasOpenRef.current) {
      returnFocusTo.current?.focus();
    }
    wasOpenRef.current = open;
  }, [open, returnFocusTo]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onNahi();
        return;
      }
      if (e.key === 'Tab' && sheetRef.current) {
        const focusables = sheetRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onNahi]);

  if (!open || !pendingEntry) return null;

  const totalMs = confirmMs ?? CONFIRM_TIMEOUT_MS;
  const elapsed = confirmStartedAt ? Math.max(0, nowMs - confirmStartedAt) : 0;
  const remainingSec = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));
  const pct = Math.max(0, Math.min(100, ((totalMs - elapsed) / totalMs) * 100));

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center bg-black/60 p-3">
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-sheet-heading"
        className="w-full max-w-xl space-y-4 rounded-[var(--r-xl)] border-2 border-[var(--g-yellow)] bg-[var(--bg)] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="save-sheet-heading"
            ref={headingRef}
            tabIndex={-1}
            className="text-xl font-bold text-[var(--g-yellow-ink)]"
          >
            {t.demo.saveSheetTitle}
          </h2>
          <span className="rounded-full border border-[var(--g-yellow)] bg-[var(--g-yellow-soft)] px-3 py-1 text-sm font-bold text-[var(--g-yellow-ink)]">
            {remainingSec} s
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full bg-[var(--g-yellow)]"
            style={{ width: `${pct}%` }}
          />
        </div>

        <p className="text-lg font-medium text-[var(--text)]">
          {showFigures ? (
            `${pendingEntry.name} · ₹${pendingEntry.amount}`
          ) : (
            <span aria-label={t.demo.amountHidden}>{t.demo.maskedPlaceholder}</span>
          )}
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onHaan}
            className="min-h-14 flex-1 rounded-full bg-[var(--g-green)] px-6 text-lg font-bold text-[var(--on-accent)] hover:opacity-95"
          >
            {t.demo.haanBtn}
          </button>
          <button
            type="button"
            onClick={onNahi}
            className="min-h-14 flex-1 rounded-full border-2 border-[var(--border)] bg-[var(--bg)] px-6 text-lg font-bold text-[var(--text)] hover:bg-[var(--surface)]"
          >
            {t.demo.nahiBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

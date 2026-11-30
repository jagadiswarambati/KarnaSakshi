import { useEffect, useRef } from 'react';
import type { Catalogue } from '../i18n/index.ts';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
  returnFocusTo: React.RefObject<HTMLButtonElement | null>;
  t: Catalogue;
}

/**
 * Labelled keyboard-shortcuts dialog (?) with focus trap, Esc close, and focus return.
 */
export function ShortcutsModal({
  open,
  onClose,
  returnFocusTo,
  t,
}: ShortcutsModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      closeBtnRef.current?.focus();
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
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])'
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
  }, [open, onClose]);

  if (!open) return null;

  const rows: Array<[string, string]> = [
    ['Space', t.shortcuts.space],
    ['Enter', t.shortcuts.enter],
    ['Backspace / U', t.shortcuts.wapas],
    ['P', t.shortcuts.privateKey],
    ['F', t.shortcuts.figuresKey],
    ['M', t.shortcuts.muteKey],
    ['C', t.shortcuts.calmKey],
    ['L', t.shortcuts.ledgerKey],
    ['R', t.shortcuts.replayKey],
    ['Ctrl / ⌘ + K', t.shortcuts.paletteKey],
    ['?', t.shortcuts.helpKey],
    ['Esc', t.shortcuts.escKey],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-dialog-title"
        className="w-full max-w-lg space-y-4 rounded-[var(--r-md)] border-2 border-[var(--focus)] bg-[var(--bg)] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="shortcuts-dialog-title" className="text-xl font-bold text-[var(--text)]">
            {t.shortcuts.title}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="min-h-12 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface)]"
          >
            {t.shortcuts.close}
          </button>
        </div>

        <dl className="divide-y divide-[var(--border)] text-sm">
          {rows.map(([keyLabel, desc]) => (
            <div key={keyLabel} className="flex items-center justify-between gap-4 py-2">
              <dt className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--g-blue-ink)]">
                {keyLabel}
              </dt>
              <dd className="text-right text-[var(--text)]">{desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

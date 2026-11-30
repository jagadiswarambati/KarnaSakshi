import { RotateCcw } from 'lucide-react';
import { UNDO_TIMEOUT_MS } from '../engine/core.js';
import type { Catalogue } from '../i18n/index.ts';

interface UndoRingProps {
  undoMs: number | null;
  undoStartedAt: number | null;
  nowMs: number;
  onWapas: () => void;
  t: Catalogue;
}

/**
 * 10-second draining teal undo banner + Wapas button using the engine's SCHEDULE ms.
 */
export function UndoRing({
  undoMs,
  undoStartedAt,
  nowMs,
  onWapas,
  t,
}: UndoRingProps) {
  const totalMs = undoMs ?? UNDO_TIMEOUT_MS;
  const elapsed = undoStartedAt ? Math.max(0, nowMs - undoStartedAt) : 0;
  const remainingSec = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));
  const fraction = Math.max(0, Math.min(1, (totalMs - elapsed) / totalMs));
  const radius = 16;
  const circumference = 2 * Math.PI * radius;

  return (
    <section
      aria-label={t.demo.wapasBtn}
      className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--r-md)] border-2 border-[var(--g-green)] bg-[var(--g-green-soft)] p-4"
    >
      <div className="flex items-center gap-3">
        <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
          <circle
            cx="20"
            cy="20"
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth="4"
          />
          <circle
            cx="20"
            cy="20"
            r={radius}
            fill="none"
            stroke="var(--g-green)"
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - fraction)}
            transform="rotate(-90 20 20)"
          />
        </svg>
        <div>
          <p className="font-semibold text-[var(--g-green-ink)]">{t.demo.undoPrompt}</p>
          <p className="text-xs font-medium text-[var(--text)]">{remainingSec} s</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onWapas}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--g-green)] px-5 py-2 font-bold text-[var(--on-accent)] hover:opacity-95"
      >
        <RotateCcw size={16} aria-hidden="true" />
        <span>{t.demo.wapasBtn}</span>
      </button>
    </section>
  );
}

import { Check, Mic, RotateCcw, X } from 'lucide-react';
import type { Catalogue } from '../i18n/index.ts';
import { buildVoiceConfirmPrompts } from '../logic/voiceConfirm.js';

export type VoiceConfirmView =
  | { status: 'idle' }
  | { status: 'awaiting_confirm'; transcript: string; parsedName: string | null }
  | { status: 'awaiting_retry' };

interface VoiceConfirmCardProps {
  state: VoiceConfirmView;
  privateMode: boolean;
  showFigures: boolean;
  lang: 'en' | 'hi';
  onAccept: () => void;
  onReject: () => void;
  onCancel: () => void;
  onRetrySpeak?: () => void;
  t: Catalogue;
}

/**
 * Accessible Voice Confirmation card shown when mic speech is captured.
 * Reads back recognized text (masked when hidden) and waits for Yes (Haan) or No (Nahi).
 */
export function VoiceConfirmCard({
  state,
  privateMode,
  showFigures,
  lang,
  onAccept,
  onReject,
  onCancel,
  onRetrySpeak,
  t,
}: VoiceConfirmCardProps) {
  if (state.status === 'idle') return null;

  if (state.status === 'awaiting_retry') {
    return (
      <section
        role="status"
        aria-label={t.voiceConfirm.title}
        className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--r-md)] border-2 border-[var(--g-blue)] bg-[var(--g-blue-soft)] p-4 text-sm font-medium text-[var(--g-blue-ink)]"
      >
        <div className="flex items-start gap-2.5">
          <Mic size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>{t.voiceConfirm.discardedNotice}</span>
        </div>
        {onRetrySpeak && (
          <button
            type="button"
            onClick={onRetrySpeak}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--g-blue)] px-4 py-2 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--g-blue-ink)]"
          >
            <Mic size={14} aria-hidden="true" />
            <span>{t.demo.voiceBtn}</span>
          </button>
        )}
      </section>
    );
  }

  const { displayTranscript, hiddenInSpeech } = buildVoiceConfirmPrompts(state.transcript, {
    privateMode,
    showFigures,
    parsedName: state.parsedName,
    lang,
  });

  return (
    <section
      aria-labelledby="voice-confirm-heading"
      className="space-y-3 rounded-[var(--r-md)] border-2 border-[var(--g-blue)] bg-[var(--bg)] p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="voice-confirm-heading"
          className="text-base font-bold text-[var(--g-blue-ink)]"
        >
          {t.voiceConfirm.title}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          aria-label={t.voiceConfirm.cancelBtn}
          className="inline-flex min-h-12 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--text)] hover:bg-[var(--bg)]"
        >
          <X size={14} aria-hidden="true" />
          <span>{t.voiceConfirm.cancelBtn}</span>
        </button>
      </div>

      <div className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <p className="text-xs font-semibold text-[var(--muted)]">{t.voiceConfirm.heardLabel}</p>
        <p className="mt-1 text-base font-semibold text-[var(--text)]">
          {showFigures ? (
            `“${displayTranscript}”`
          ) : (
            <span aria-label={t.demo.amountHidden}>{displayTranscript || t.demo.amountHidden}</span>
          )}
        </p>
      </div>

      <p className="text-sm font-semibold text-[var(--text)]">{t.voiceConfirm.question}</p>

      {hiddenInSpeech && (
        <p className="text-xs font-medium text-[var(--g-yellow-ink)]">
          {t.voiceConfirm.privateMaskedNote}
        </p>
      )}

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onAccept}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--g-green)] px-5 py-2.5 text-sm font-bold text-[var(--on-accent)] hover:opacity-95"
        >
          <Check size={16} aria-hidden="true" />
          <span>{t.voiceConfirm.yesBtn}</span>
        </button>
        <button
          type="button"
          onClick={onReject}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-bold text-[var(--text)] hover:border-[var(--g-red)] hover:bg-[var(--g-red-soft)] hover:text-[var(--g-red-ink)]"
        >
          <RotateCcw size={16} aria-hidden="true" />
          <span>{t.voiceConfirm.noBtn}</span>
        </button>
      </div>
    </section>
  );
}

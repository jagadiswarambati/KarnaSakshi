import { AlertTriangle, Equal, Minus, Plus, SearchX } from 'lucide-react';
import { formatAge, type ClaimResult } from '../engine/core.js';
import type { Catalogue } from '../i18n/index.ts';

interface AnswerCardProps {
  result: ClaimResult | null;
  answerText: string;
  showFigures: boolean;
  nowMs: number;
  t: Catalogue;
}

/**
 * Renders the engine's claim-match result with colour + glyph + explicit wording (never colour alone).
 */
export function AnswerCard({
  result,
  answerText,
  showFigures,
  nowMs,
  t,
}: AnswerCardProps) {
  const status = result?.status;
  const isDiff = status === 'LESS' || status === 'MORE';
  const isMatch = status === 'MATCH';
  const isRequest = status === 'PAYMENT_REQUEST';

  const cardClass = isDiff
    ? 'stripe-difference border-2 border-[var(--g-yellow)] bg-[var(--surface)]'
    : isMatch
      ? 'border-2 border-[var(--g-green)] bg-[var(--g-green-soft)]'
      : isRequest
        ? 'border-2 border-[var(--g-red)] bg-[var(--g-red-soft)]'
        : 'ks-panel';

  return (
    <section
      data-tilt
      aria-labelledby="answer-heading"
      className={`rounded-[var(--r-md)] p-5 ${cardClass}`}
    >
      <h2 id="answer-heading" className="text-sm font-semibold text-[var(--muted)]">
        {t.demo.answerTitle}
      </h2>

      {result && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {isMatch && (
            <span className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] bg-[var(--g-green)] px-3 py-1 text-sm font-bold text-[var(--on-accent)]">
              <Equal size={16} aria-hidden="true" />
              <span>{t.demo.statusMatch}</span>
            </span>
          )}
          {status === 'LESS' && (
            <span className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] bg-[var(--g-yellow)] px-3 py-1 text-sm font-bold text-[var(--on-yellow)]">
              <Minus size={16} aria-hidden="true" />
              <span>
                {showFigures ? `${result.diff} ${t.demo.statusLess}` : t.demo.amountHidden}
              </span>
            </span>
          )}
          {status === 'MORE' && (
            <span className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] bg-[var(--g-yellow)] px-3 py-1 text-sm font-bold text-[var(--on-yellow)]">
              <Plus size={16} aria-hidden="true" />
              <span>
                {showFigures ? `${result.diff} ${t.demo.statusMore}` : t.demo.amountHidden}
              </span>
            </span>
          )}
          {status === 'NO_ALERT' && (
            <span className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-sm font-semibold text-[var(--text)]">
              <SearchX size={16} aria-hidden="true" />
              <span>{t.demo.statusNone}</span>
            </span>
          )}
          {isRequest && (
            <span className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] bg-[var(--g-red)] px-3 py-1 text-sm font-bold text-[var(--on-accent)]">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>{t.demo.statusRequest}</span>
            </span>
          )}
        </div>
      )}

      <p className="mt-3 text-base font-medium text-[var(--text)]">
        {answerText || t.demo.transcriptEmpty}
      </p>

      {result?.alert && (
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--muted)]">
          <div>
            <dt className="sr-only">{t.demo.appLabel}</dt>
            <dd className="font-semibold text-[var(--text)]">{result.alert.app}</dd>
          </div>
          <div>
            <dt className="sr-only">{t.demo.amountLabel}</dt>
            <dd className="font-semibold text-[var(--g-blue-ink)]">
              {showFigures ? (
                `₹${result.alert.amount}`
              ) : (
                <span aria-label={t.demo.amountHidden}>{t.demo.maskedPlaceholder}</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="inline">{t.demo.nameHint} </dt>
            <dd className="inline">
              {showFigures ? result.alert.payerName : t.demo.amountHidden}
            </dd>
          </div>
          <div>
            <dt className="sr-only">{t.demo.timeLabel}</dt>
            <dd>{formatAge(result.alert.ts, nowMs)}</dd>
          </div>
        </dl>
      )}

      {result?.nameDiffers && (
        <p className="mt-2 text-sm font-medium text-[var(--g-yellow-ink)]">{t.demo.nameDiffersNote}</p>
      )}
    </section>
  );
}

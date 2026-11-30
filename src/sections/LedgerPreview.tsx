import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../engine/settings.tsx';
import type { Catalogue, Lang } from '../i18n/index.ts';

interface LedgerPreviewProps {
  t: Catalogue;
  lang: Lang;
}

/**
 * Section 6: Ledger preview (#ledger) with perforated ruled-paper khata slips,
 * bilingual receipt, Flip/ticker/ScrambleText motion, and DOM-omitted masking.
 */
export function LedgerPreview({ t, lang }: LedgerPreviewProps) {
  const { calm } = useSettings();
  const [revealed, setRevealed] = useState(false);
  const scopeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    if (!revealed || calm || reduced) return;

    let cancelled = false;
    let revert: (() => void) | null = null;

    void Promise.all([
      import('gsap'),
      import('gsap/ScrambleTextPlugin'),
      import('../motion/tokens.ts'),
    ]).then(([gsapMod, scrambleMod, tokensMod]) => {
      if (cancelled || !scopeRef.current) return;
      const gsap = gsapMod.default;
      gsap.registerPlugin(scrambleMod.ScrambleTextPlugin);
      tokensMod.ensureMotionTokens();

      const ctx = gsap.context(() => {
        for (const el of scopeRef.current?.querySelectorAll<HTMLElement>('.ks-scramble-amount') ?? []) {
          const finalText = el.dataset.final ?? '';
          gsap.fromTo(
            el,
            { scrambleText: { text: '₹•••', chars: '0123456789' } },
            {
              scrambleText: { text: finalText, chars: '0123456789' },
              duration: 0.5,
              ease: tokensMod.EASINGS.out,
            }
          );
        }
        for (const ticker of scopeRef.current?.querySelectorAll<HTMLElement>('.ks-ledger-ticker') ?? []) {
          const target = Number(ticker.dataset.target ?? '0');
          const counter = { val: 0 };
          gsap.to(counter, {
            val: target,
            duration: tokensMod.DURATIONS_S.dur5,
            ease: tokensMod.EASINGS.out,
            snap: { val: 1 },
            onUpdate: () => {
              ticker.textContent = `₹${Math.round(counter.val)}`;
            },
          });
        }
      }, scopeRef);
      revert = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [revealed, calm]);

  return (
    <section
      ref={scopeRef}
      id="ledger"
      data-reveal-kind="ledger"
      aria-labelledby="ledger-preview-heading"
      lang={lang}
      className="ks-reveal mx-auto max-w-6xl space-y-8 border-t border-[var(--border)] px-4 py-16"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h2
            id="ledger-preview-heading"
            className="font-bold text-[var(--text)]"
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
          className={`min-h-12 rounded-full border-2 px-5 py-2 text-sm font-semibold transition-colors ${
            revealed
              ? 'border-[var(--g-blue)] bg-[var(--g-blue)] text-[var(--on-accent)]'
              : 'border-[var(--g-blue)] bg-[var(--bg)] text-[var(--g-blue-ink)] hover:bg-[var(--g-blue-soft)]'
          }`}
        >
          {revealed ? t.home.ledgerPreview.hideBtn : t.home.ledgerPreview.revealBtn}
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div
          data-glow
          className="ks-ledger-slip khata-slip khata-slip-perforated space-y-4 rounded-b-[var(--r-md)] p-6 pt-8"
        >
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
            <h3 className="text-lg font-bold text-[var(--text)]">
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
                className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] pb-2"
              >
                <div>
                  <p className="font-bold text-[var(--text)]">
                    {revealed ? entry.name : t.home.ledgerPreview.hiddenLabel}
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    {revealed ? entry.note : t.home.ledgerPreview.hiddenLabel}
                  </p>
                </div>
                <span className="font-bold text-[var(--g-blue-ink)]">
                  {revealed ? (
                    <span
                      className="ks-scramble-amount ks-ledger-ticker"
                      data-final={entry.amount}
                      data-target={entry.amount.replace(/\D/g, '')}
                    >
                      {entry.amount}
                    </span>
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
          <h3 className="text-lg font-bold text-[var(--g-green-ink)]">
            {t.home.ledgerPreview.receiptHeading}
          </h3>
          {revealed ? (
            <pre className="whitespace-pre-wrap rounded-[var(--r-sm)] border border-[var(--g-green)] bg-[var(--g-green-soft)] p-4 font-sans text-sm text-[var(--text)]">
              {t.home.ledgerPreview.receiptBody}
            </pre>
          ) : (
            <p
              aria-label={t.home.ledgerPreview.hiddenLabel}
              className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] p-4 text-sm text-[var(--muted)]"
            >
              {t.home.ledgerPreview.masked} · {t.home.ledgerPreview.hiddenLabel}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

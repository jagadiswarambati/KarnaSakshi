import { Check, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';
import type { Catalogue } from '../i18n/index.ts';

interface ReceiptCardProps {
  receipt: string | null;
  showFigures: boolean;
  t: Catalogue;
}

/**
 * Bilingual receipt card with native Share (when supported), Copy + wa.me link,
 * and a styled Preview bubble without any WhatsApp branding.
 */
export function ReceiptCard({ receipt, showFigures, t }: ReceiptCardProps) {
  const [copied, setCopied] = useState(false);

  if (!receipt) return null;

  const canShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const waHref = `https://wa.me/?text=${encodeURIComponent(receipt)}`;

  const handleShare = async () => {
    try {
      // navigator.share may reject if user cancels or platform lacks share targets.
      await navigator.share({ title: t.app.title, text: receipt });
    } catch {
      // Ignore user cancellation.
    }
  };

  const handleCopy = async () => {
    try {
      // Clipboard API requires secure context / permission.
      await navigator.clipboard.writeText(receipt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-labelledby="receipt-heading" className="ks-panel space-y-4 p-5">
      <h2 id="receipt-heading" className="text-lg font-bold text-[var(--g-green-ink)]">
        {t.demo.receiptTitle}
      </h2>

      {!showFigures ? (
        <p aria-label={t.demo.amountHidden} className="text-sm text-[var(--muted)]">
          {t.demo.maskedPlaceholder} · {t.demo.amountHidden}
        </p>
      ) : (
        <>
          <div className="space-y-1.5 rounded-[var(--r-md)] border border-[var(--g-green)] bg-[var(--g-green-soft)] p-4">
            <span className="inline-block rounded-[var(--r-sm)] bg-[var(--bg)] px-2 py-0.5 text-xs font-semibold text-[var(--g-green-ink)]">
              {t.demo.receiptPreview}
            </span>
            <pre className="whitespace-pre-wrap font-sans text-sm text-[var(--text)]">
              {receipt}
            </pre>
          </div>

          <div className="flex flex-wrap gap-3">
            {canShare ? (
              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--g-green)] px-5 py-2 font-bold text-[var(--on-accent)]"
              >
                <Share2 size={16} aria-hidden="true" />
                <span>{t.demo.shareReceipt}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--g-green)] px-5 py-2 font-bold text-[var(--on-accent)]"
                >
                  {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                  <span>{copied ? t.demo.copied : t.demo.copyReceipt}</span>
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center rounded-full border border-[var(--g-green)] bg-[var(--bg)] px-5 py-2 font-semibold text-[var(--g-green-ink)] no-underline hover:bg-[var(--g-green)] hover:text-[var(--on-accent)]"
                >
                  {t.demo.whatsappLink}
                </a>
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}

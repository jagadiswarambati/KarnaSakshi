import type { Catalogue, Lang } from '../i18n/index.ts';

interface BadgeProps {
  text: Catalogue['badge']['simulated'];
  lang: Lang;
}

/**
 * Persistent simulated-alerts disclosure badge rendered on every route.
 * Cannot be removed or hidden by Calm mode or high contrast.
 */
export function Badge({ text, lang }: BadgeProps) {
  return (
    <div className="ks-badge-shell">
      <div
        role="note"
        lang={lang}
        className="inline-flex min-h-12 items-center gap-2 rounded-[var(--r-sm)] border-2 border-[var(--honey)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold text-[var(--paper)] shadow-md"
      >
        <span
          aria-hidden="true"
          className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--honey)]"
        />
        <span>{text}</span>
      </div>
    </div>
  );
}

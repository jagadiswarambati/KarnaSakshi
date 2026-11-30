interface ToggleProps {
  pressed: boolean;
  onToggle: () => void;
  label: string;
  lang?: string;
  className?: string;
}

/**
 * Accessible toggle button (>= 48 px target) backed by aria-pressed.
 */
export function Toggle({ pressed, onToggle, label, lang, className = '' }: ToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      lang={lang}
      className={`min-h-12 min-w-12 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
        pressed
          ? 'border-[var(--g-blue)] bg-[var(--g-blue-soft)] text-[var(--g-blue-ink)]'
          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--muted)] hover:bg-[var(--surface)]'
      } ${className}`}
    >
      {label}
    </button>
  );
}

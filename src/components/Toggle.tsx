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
      className={`min-h-12 min-w-12 rounded-full border px-4 py-2 text-sm font-semibold ${
        pressed
          ? 'border-[var(--teal)] bg-[var(--teal)] text-[var(--ink)]'
          : 'border-[var(--muted)] bg-[var(--surface)] text-[var(--paper)] hover:border-[var(--paper)]'
      } ${className}`}
    >
      {label}
    </button>
  );
}

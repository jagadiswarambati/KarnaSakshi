import { Command } from 'cmdk';
import type { Catalogue } from '../i18n/index.ts';

export interface PaletteAction {
  id: string;
  label: string;
  shortcut?: string;
  onRun: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: PaletteAction[];
  t: Catalogue;
}

/**
 * Lazy-loaded cmdk command palette giving keyboard/mouse access to every demo shortcut.
 */
export default function CommandPalette({
  open,
  onOpenChange,
  actions,
  t,
}: CommandPaletteProps) {
  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label={t.shortcuts.paletteKey}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-[var(--r-md)] border-2 border-[var(--focus)] bg-[var(--bg)] text-[var(--text)] shadow-2xl">
        <Command.Input
          placeholder={t.shortcuts.palettePlaceholder}
          className="min-h-12 w-full border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
        />
        <Command.List className="max-h-72 overflow-y-auto p-2">
          <Command.Empty className="px-3 py-4 text-sm text-[var(--muted)]">
            {t.shortcuts.paletteEmpty}
          </Command.Empty>
          {actions.map((act) => (
            <Command.Item
              key={act.id}
              value={act.label}
              onSelect={() => {
                onOpenChange(false);
                act.onRun();
              }}
              className="flex min-h-12 cursor-pointer items-center justify-between rounded-[var(--r-sm)] px-3 py-2 text-sm text-[var(--text)] aria-selected:bg-[var(--g-blue-soft)] aria-selected:text-[var(--g-blue-ink)]"
            >
              <span>{act.label}</span>
              {act.shortcut && (
                <kbd className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--muted)]">
                  {act.shortcut}
                </kbd>
              )}
            </Command.Item>
          ))}
        </Command.List>
      </div>
    </Command.Dialog>
  );
}

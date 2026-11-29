import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { maskForAnnouncement } from '../logic/announce.js';
import { useSettings } from '../engine/settings.tsx';

interface AnnounceOptions {
  assertive?: boolean;
  name?: string | null;
}

type AnnounceFn = (text: string, options?: AnnounceOptions) => void;

const LiveRegionContext = createContext<AnnounceFn | null>(null);

/**
 * Dual polite/assertive aria-live host that masks figures whenever `canDisclose` is false.
 */
export function LiveRegionProvider({ children }: { children: ReactNode }) {
  const { canDisclose } = useSettings();
  const [politeMsg, setPoliteMsg] = useState('');
  const [assertiveMsg, setAssertiveMsg] = useState('');

  const announce = useCallback<AnnounceFn>(
    (text, options = {}) => {
      const safeText = maskForAnnouncement(text, canDisclose, options.name ?? null);
      if (options.assertive) {
        setAssertiveMsg('');
        window.setTimeout(() => setAssertiveMsg(safeText), 20);
      } else {
        setPoliteMsg('');
        window.setTimeout(() => setPoliteMsg(safeText), 20);
      }
    },
    [canDisclose]
  );

  return (
    <LiveRegionContext.Provider value={announce}>
      {children}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {politeMsg}
      </div>
      <div aria-live="assertive" aria-atomic="true" className="sr-only">
        {assertiveMsg}
      </div>
    </LiveRegionContext.Provider>
  );
}

/**
 * Access the privacy-aware screen-reader `announce` function.
 */
export function useAnnounce(): AnnounceFn {
  const fn = useContext(LiveRegionContext);
  if (!fn) {
    throw new Error('useAnnounce must be used inside LiveRegionProvider');
  }
  return fn;
}

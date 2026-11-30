import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { maskForAnnouncement } from '../logic/announce.js';
import { useSettings } from '../engine/settings.tsx';

interface AnnounceOptions {
  assertive?: boolean;
  name?: string | null;
}

type AnnounceFn = (text: string, options?: AnnounceOptions) => void;

const LiveRegionContext = createContext<AnnounceFn | null>(null);

/**
 * Dual polite/assertive aria-live host that masks figures whenever `canDisclose` is false,
 * queues same-tick polite updates so rapid announcements are not lost, and cleans up timers.
 */
export function LiveRegionProvider({ children }: { children: ReactNode }) {
  const { canDisclose } = useSettings();
  const [politeMsg, setPoliteMsg] = useState('');
  const [assertiveMsg, setAssertiveMsg] = useState('');
  const politeQueueRef = useRef<string[]>([]);
  const politeTimerRef = useRef<number | null>(null);
  const assertiveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (politeTimerRef.current !== null) window.clearTimeout(politeTimerRef.current);
      if (assertiveTimerRef.current !== null) window.clearTimeout(assertiveTimerRef.current);
      politeQueueRef.current = [];
    };
  }, []);

  const flushPolite = useCallback(() => {
    const next = politeQueueRef.current.shift();
    if (!next) {
      politeTimerRef.current = null;
      return;
    }
    setPoliteMsg('');
    politeTimerRef.current = window.setTimeout(() => {
      setPoliteMsg(next);
      if (politeQueueRef.current.length > 0) {
        politeTimerRef.current = window.setTimeout(flushPolite, 120);
      } else {
        politeTimerRef.current = null;
      }
    }, 20);
  }, []);

  const announce = useCallback<AnnounceFn>(
    (text, options = {}) => {
      const safeText = maskForAnnouncement(text, canDisclose, options.name ?? null);
      if (!safeText) return;
      if (options.assertive) {
        if (assertiveTimerRef.current !== null) {
          window.clearTimeout(assertiveTimerRef.current);
        }
        setAssertiveMsg('');
        assertiveTimerRef.current = window.setTimeout(() => {
          assertiveTimerRef.current = null;
          setAssertiveMsg(safeText);
        }, 20);
      } else {
        politeQueueRef.current.push(safeText);
        if (politeTimerRef.current === null) {
          flushPolite();
        }
      }
    },
    [canDisclose, flushPolite]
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

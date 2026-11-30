import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getRecognitionLang, type Lang, type RecognitionLang } from '../i18n/index.ts';
import { isStorageAvailable, safeGet, safeSet } from '../logic/storage.js';

export const SETTINGS_KEYS = {
  privateMode: 'ks:private',
  showFigures: 'ks:reveal',
  lang: 'ks:lang',
  calm: 'ks:calm',
  mute: 'ks:mute',
  introSeen: 'ks:intro-seen',
} as const;

export interface SettingsState {
  privateMode: boolean;
  showFigures: boolean;
  canDisclose: boolean;
  lang: Lang;
  recognitionLang: RecognitionLang;
  calm: boolean;
  mute: boolean;
  highContrast: boolean;
  introSeen: boolean;
  storageBlocked: boolean;
}

export interface SettingsContextValue extends SettingsState {
  togglePrivateMode: () => void;
  toggleShowFigures: () => void;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  toggleCalm: () => void;
  toggleMute: () => void;
  toggleHighContrast: () => void;
  markIntroSeen: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function prefersReducedMotion(): boolean {
  try {
    // matchMedia may be absent in non-DOM test environments.
    return typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function prefersHighContrast(): boolean {
  try {
    // matchMedia may be absent in non-DOM test environments.
    return typeof window !== 'undefined' &&
      window.matchMedia('(prefers-contrast: more)').matches;
  } catch {
    return false;
  }
}

/**
 * Provides persisted accessibility, privacy, language, and sound settings.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [privateMode, setPrivateMode] = useState<boolean>(() =>
    Boolean(safeGet(SETTINGS_KEYS.privateMode, true))
  );
  const [showFigures, setShowFigures] = useState<boolean>(() =>
    Boolean(safeGet(SETTINGS_KEYS.showFigures, false))
  );
  const [lang, setLangState] = useState<Lang>(() =>
    safeGet<string>(SETTINGS_KEYS.lang, 'en') === 'hi' ? 'hi' : 'en'
  );
  const [calm, setCalm] = useState<boolean>(() =>
    Boolean(safeGet(SETTINGS_KEYS.calm, prefersReducedMotion()))
  );
  const [mute, setMute] = useState<boolean>(() =>
    Boolean(safeGet(SETTINGS_KEYS.mute, true))
  );
  const [highContrast, setHighContrast] = useState<boolean>(() => prefersHighContrast());
  const [introSeen, setIntroSeen] = useState<boolean>(() =>
    Boolean(safeGet(SETTINGS_KEYS.introSeen, false))
  );
  const [storageBlocked, setStorageBlocked] = useState<boolean>(
    () => typeof window !== 'undefined' && !isStorageAvailable()
  );

  const persist = (key: string, value: unknown) => {
    const ok = safeSet(key, value);
    if (!ok) setStorageBlocked(true);
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('calm-mode', calm);
    if (highContrast) {
      root.setAttribute('data-contrast', 'high');
    } else {
      root.removeAttribute('data-contrast');
    }
    root.lang = lang;
  }, [calm, highContrast, lang]);

  const value: SettingsContextValue = {
    privateMode,
    showFigures,
    canDisclose: privateMode || showFigures,
    lang,
    recognitionLang: getRecognitionLang(lang),
    calm,
    mute,
    highContrast,
    introSeen,
    storageBlocked,
    togglePrivateMode: () => {
      setPrivateMode((prev) => {
        const next = !prev;
        persist(SETTINGS_KEYS.privateMode, next);
        return next;
      });
    },
    toggleShowFigures: () => {
      setShowFigures((prev) => {
        const next = !prev;
        persist(SETTINGS_KEYS.showFigures, next);
        return next;
      });
    },
    setLang: (nextLang: Lang) => {
      setLangState(nextLang);
      persist(SETTINGS_KEYS.lang, nextLang);
    },
    toggleLang: () => {
      setLangState((prev) => {
        const next: Lang = prev === 'en' ? 'hi' : 'en';
        persist(SETTINGS_KEYS.lang, next);
        return next;
      });
    },
    toggleCalm: () => {
      setCalm((prev) => {
        const next = !prev;
        persist(SETTINGS_KEYS.calm, next);
        return next;
      });
    },
    toggleMute: () => {
      setMute((prev) => {
        const next = !prev;
        persist(SETTINGS_KEYS.mute, next);
        return next;
      });
    },
    toggleHighContrast: () => {
      setHighContrast((prev) => !prev);
    },
    markIntroSeen: () => {
      setIntroSeen(true);
      persist(SETTINGS_KEYS.introSeen, true);
    },
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

/**
 * Read the KarnaSakshi settings context.
 */
export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return ctx;
}

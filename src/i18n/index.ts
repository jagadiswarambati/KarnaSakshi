import en from './en.json';
import hi from './hi.json';

export type Lang = 'en' | 'hi';
export type RecognitionLang = 'en-IN' | 'hi-IN';
export type Catalogue = typeof en;

const CATALOGUES: Record<Lang, Catalogue> = { en, hi };

/**
 * Return the full localized catalogue for the active UI language.
 */
export function getCatalogue(lang: Lang): Catalogue {
  return CATALOGUES[lang];
}

/**
 * Resolve a dot-separated i18n key from the active language catalogue and interpolate `{param}` tokens.
 */
export function t(
  lang: Lang,
  key: string,
  params?: Record<string, string | number>
): string {
  const root: unknown = CATALOGUES[lang];
  const segments = key.split('.');
  let current: unknown = root;
  for (const seg of segments) {
    if (current && typeof current === 'object' && seg in current) {
      current = (current as Record<string, unknown>)[seg];
    } else {
      current = undefined;
      break;
    }
  }
  const template = typeof current === 'string' ? current : key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, k: string) => {
    const val = params[k];
    return val === undefined ? '' : String(val);
  });
}

/**
 * Map UI language to Web Speech recognition locale.
 */
export function getRecognitionLang(lang: Lang): RecognitionLang {
  return lang === 'hi' ? 'hi-IN' : 'en-IN';
}

import type { TtsPort, TtsSpeakOptions, TtsSpeakResult } from '../ports.d.ts';

const VOICES_WAIT_MS = 1500;

function pickVoiceForLang(
  voices: SpeechSynthesisVoice[],
  preferredLang: 'en-IN' | 'hi-IN' = 'en-IN'
): SpeechSynthesisVoice | null {
  if (preferredLang === 'hi-IN') {
    const hiExact = voices.find((v) => v.lang.toLowerCase() === 'hi-in');
    if (hiExact) return hiExact;
    const anyHi = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (anyHi) return anyHi;
  }
  const enIn = voices.find((v) => v.lang.toLowerCase() === 'en-in');
  if (enIn) return enIn;
  const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en-'));
  if (anyEn) return anyEn;
  const def = voices.find((v) => v.default);
  return def ?? voices[0] ?? null;
}

function splitSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return trimmed
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Wait up to 1500 ms for browser speechSynthesis voices to load.
 */
function loadVoicesWithTimeout(synth: SpeechSynthesis): Promise<SpeechSynthesisVoice[]> {
  const immediate = synth.getVoices();
  if (immediate.length > 0) return Promise.resolve(immediate);

  return new Promise((resolve) => {
    let settled = false;
    let timerId = 0;

    const finish = (voices: SpeechSynthesisVoice[]) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      synth.removeEventListener('voiceschanged', onVoicesChanged);
      resolve(voices);
    };

    const onVoicesChanged = () => {
      const list = synth.getVoices();
      if (list.length > 0) finish(list);
    };

    synth.addEventListener('voiceschanged', onVoicesChanged);
    timerId = window.setTimeout(() => {
      finish(synth.getVoices());
    }, VOICES_WAIT_MS);
  });
}

/**
 * Create a Web Speech synthesis adapter behind TtsPort.
 * Never rejects; cancels prior speech before speaking and splits into short sentences.
 */
export function createTtsAdapter(): TtsPort {
  let speaking = false;
  let cancelToken = 0;
  let resolveCurrent: ((result: TtsSpeakResult) => void) | null = null;

  const getSynth = (): SpeechSynthesis | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    return window.speechSynthesis ?? null;
  };

  const cancel = () => {
    cancelToken += 1;
    speaking = false;
    const synth = getSynth();
    if (synth) {
      try {
        // speechSynthesis.cancel() may throw in restricted embedded webviews.
        synth.cancel();
      } catch {
        // Ignore cancel errors.
      }
    }
    if (resolveCurrent) {
      const done = resolveCurrent;
      resolveCurrent = null;
      done({ status: 'cancelled' });
    }
  };

  const speakSentence = (
    synth: SpeechSynthesis,
    sentence: string,
    voice: SpeechSynthesisVoice,
    token: number,
    options?: TtsSpeakOptions
  ): Promise<'ok' | 'cancelled' | 'error'> => {
    return new Promise((resolve) => {
      if (token !== cancelToken) {
        resolve('cancelled');
        return;
      }
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = options?.lang ?? 'en-IN';
      utterance.voice = voice;

      let settled = false;
      const safetyMs = Math.max(4500, sentence.length * 140);
      const safetyTimer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(token === cancelToken ? 'ok' : 'cancelled');
      }, safetyMs);

      const cleanup = () => {
        window.clearTimeout(safetyTimer);
        utterance.onend = null;
        utterance.onerror = null;
        utterance.onboundary = null;
      };

      utterance.onboundary = (ev) => {
        if (token === cancelToken) {
          options?.onBoundary?.(ev.charIndex);
        }
      };

      utterance.onend = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(token === cancelToken ? 'ok' : 'cancelled');
      };

      utterance.onerror = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(token === cancelToken ? 'error' : 'cancelled');
      };

      try {
        // speak() can throw if synthesis is unavailable or blocked.
        synth.speak(utterance);
      } catch {
        cleanup();
        resolve('error');
      }
    });
  };

  return {
    isSpeaking() {
      const synth = getSynth();
      return speaking || Boolean(synth?.speaking);
    },

    cancel,

    async speak(text: string, options?: TtsSpeakOptions): Promise<TtsSpeakResult> {
      const synth = getSynth();
      if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
        return { status: 'unsupported' };
      }

      cancel();
      const myToken = cancelToken;
      const sentences = splitSentences(text);
      if (sentences.length === 0) {
        return { status: 'spoken' };
      }

      const voices = await loadVoicesWithTimeout(synth);
      if (myToken !== cancelToken) {
        return { status: 'cancelled' };
      }

      const chosen = pickVoiceForLang(voices, options?.lang ?? 'en-IN');
      if (!chosen) {
        return { status: 'no_voice' };
      }

      speaking = true;
      return new Promise<TtsSpeakResult>((resolve) => {
        resolveCurrent = resolve;
        void (async () => {
          for (const sentence of sentences) {
            const outcome = await speakSentence(synth, sentence, chosen, myToken, options);
            if (outcome !== 'ok') {
              speaking = false;
              if (resolveCurrent === resolve) resolveCurrent = null;
              resolve({ status: outcome === 'cancelled' ? 'cancelled' : 'error' });
              return;
            }
          }
          speaking = false;
          if (resolveCurrent === resolve) resolveCurrent = null;
          resolve({ status: 'spoken' });
        })();
      });
    },
  };
}

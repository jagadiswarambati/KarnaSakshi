import { mapSttError, mapSttSupport } from '../logic/sttErrors.js';
import type { SttAlternative, SttPort, SttStartOptions } from '../ports.d.ts';

const STT_CEILING_MS = 12_000;

interface BrowserSpeechAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface BrowserSpeechResult {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: BrowserSpeechAlternative | undefined;
}

interface BrowserSpeechResultEvent {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    readonly [index: number]: BrowserSpeechResult | undefined;
  };
}

interface BrowserSpeechErrorEvent {
  readonly error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  maxAlternatives: number;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: BrowserSpeechResultEvent) => void) | null;
  onerror: ((ev: BrowserSpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechCtor = new () => BrowserSpeechRecognition;

function getSpeechCtor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

/**
 * Create a Web Speech recognition adapter behind SttPort.
 * Never auto-restarts and enforces a hard 12-second session ceiling.
 */
export function createSttAdapter(): SttPort {
  let activeSession: BrowserSpeechRecognition | null = null;
  let ceilingTimer: number | null = null;
  let activeOnEnd: (() => void) | null = null;
  let ended = false;

  const clearCeiling = () => {
    if (ceilingTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(ceilingTimer);
      ceilingTimer = null;
    }
  };

  const cleanupSession = (notifyEnd: boolean) => {
    clearCeiling();
    const session = activeSession;
    const onEnd = activeOnEnd;
    activeSession = null;
    activeOnEnd = null;
    if (session) {
      session.onresult = null;
      session.onerror = null;
      session.onend = null;
    }
    if (notifyEnd && !ended) {
      ended = true;
      onEnd?.();
    }
  };

  return {
    getSupport() {
      const hasApi = Boolean(getSpeechCtor());
      const isSecureContext =
        typeof window !== 'undefined' ? Boolean(window.isSecureContext) : false;
      return mapSttSupport({ isSecureContext, hasApi });
    },

    isListening() {
      return activeSession !== null;
    },

    stop() {
      const session = activeSession;
      if (!session) {
        clearCeiling();
        return;
      }
      try {
        // Calling stop() on an already-ended SpeechRecognition can throw InvalidStateError.
        session.stop();
      } catch {
        // Ignore state errors when stopping an inactive session.
      }
      cleanupSession(true);
    },

    start(options: SttStartOptions) {
      const supportIssue = this.getSupport();
      if (supportIssue) {
        options.onError(supportIssue.key);
        return false;
      }
      const Ctor = getSpeechCtor();
      if (!Ctor) {
        options.onError('unsupported');
        return false;
      }

      if (activeSession) {
        this.stop();
      }

      // A fresh recognition instance is created per start; microphone permission is
      // requested only because the caller invokes start() from an explicit user gesture.
      const rec = new Ctor();
      rec.lang = options.lang;
      rec.maxAlternatives = 3;
      rec.continuous = false;
      rec.interimResults = true;

      ended = false;
      activeSession = rec;
      activeOnEnd = options.onEnd;

      rec.onresult = (ev) => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
          const result = ev.results[i];
          if (!result) continue;
          if (result.isFinal) {
            const alternatives: SttAlternative[] = [];
            for (let a = 0; a < result.length; a += 1) {
              const alt = result[a];
              if (!alt || !alt.transcript.trim()) continue;
              alternatives.push({
                transcript: alt.transcript.trim(),
                confidence: alt.confidence > 0 ? alt.confidence : null,
              });
            }
            if (alternatives.length > 0) {
              options.onFinal(alternatives);
            }
          } else {
            const top = result[0];
            if (top?.transcript) {
              interim += top.transcript;
            }
          }
        }
        if (interim.trim()) {
          options.onInterim(interim.trim());
        }
      };

      rec.onerror = (ev) => {
        const mapped = mapSttError(ev.error);
        cleanupSession(true);
        if (mapped) {
          options.onError(mapped.key);
        }
      };

      rec.onend = () => {
        // Never auto-restart on end.
        cleanupSession(true);
      };

      ceilingTimer = window.setTimeout(() => {
        this.stop();
      }, STT_CEILING_MS);

      try {
        // Browser may throw synchronously if called outside a valid gesture or state.
        rec.start();
        return true;
      } catch {
        cleanupSession(true);
        options.onError('failed');
        return false;
      }
    },
  };
}

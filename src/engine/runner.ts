import { CLAIM_WINDOW_MS, MAX_AMOUNT_RUPEES } from '../config.ts';
import {
  init,
  presentClaim,
  presentKey,
  reduce,
  sanitizeAlert,
  type ClaimResult,
  type EngineState,
  type LedgerEntry,
  type SanitizedAlert,
} from '../engine/core.js';
import type { Lang } from '../i18n/index.ts';
import { interpretEffects } from '../logic/interpret.js';
import { matchMeta, type MetaCommand } from '../logic/metaCommands.js';
import { canDisclose, disclosureFlipUtterance } from '../logic/privacy.js';
import { isStorageAvailable, loadLedger, safeGet, safeSet } from '../logic/storage.js';
import type { TtsPort } from '../ports.d.ts';

export const LEDGER_STORAGE_KEY = 'ks:ledger';

export interface RunnerSnapshot {
  engineState: EngineState;
  claimResult: ClaimResult | null;
  answerText: string;
  lastSpeech: string;
  confirmMs: number | null;
  confirmStartedAt: number | null;
  undoMs: number | null;
  undoStartedAt: number | null;
  answerStartMs: number | null;
  storageBlocked: boolean;
  corruptRecovered: boolean;
}

export interface RunnerDeps {
  tts: TtsPort;
  onMetaCommand: (cmd: MetaCommand) => void;
  onAnnouncement: (text: string, options?: { assertive?: boolean; name?: string | null }) => void;
  onSoundCue: (cue: 'alertSeen' | 'difference' | 'saved' | 'undo') => void;
  onSpeakingChange?: (speaking: boolean, boundaryTick?: number) => void;
  onStateChange: (snapshot: RunnerSnapshot) => void;
  clock?: () => number;
}

function hydrateStoredLedger(): { entries: LedgerEntry[]; corrupt: boolean } {
  const raw = typeof window !== 'undefined' ? safeGet<unknown>(LEDGER_STORAGE_KEY, null) : null;
  const { entries, corrupt } = loadLedger(raw);
  return {
    entries: entries.map((e) => ({
      id: e.id,
      name: e.customer,
      amount: e.amount,
      createdAt: e.createdAt ?? Date.now(),
      voided: e.voidedAt !== undefined,
    })),
    corrupt,
  };
}

function persistLedgerEntries(ledger: ReadonlyArray<LedgerEntry>): boolean {
  const payload = ledger.map((e) => ({
    id: e.id,
    customer: e.name,
    amount: e.amount,
    createdAt: e.createdAt,
    ...(e.voided ? { voidedAt: Date.now() } : {}),
  }));
  return safeSet(LEDGER_STORAGE_KEY, payload);
}

/**
 * Coordinates the pure core.js engine, interpretEffects, timers, TTS, and storage.
 */
export function createRunner(
  initialFlags: { privateMode: boolean; showFigures: boolean; lang: Lang },
  deps: RunnerDeps
) {
  const clock = deps.clock ?? (() => Date.now());
  const hydrated = hydrateStoredLedger();

  let flags = { ...initialFlags };
  let prevCan = canDisclose(flags);
  let speakToken = 0;
  let timerToken = 0;
  let state: EngineState = init({ ledger: hydrated.entries, lang: flags.lang });
  let snapshot: RunnerSnapshot = {
    engineState: state,
    claimResult: null,
    answerText: '',
    lastSpeech: '',
    confirmMs: null,
    confirmStartedAt: null,
    undoMs: null,
    undoStartedAt: null,
    answerStartMs: null,
    storageBlocked: false,
    corruptRecovered: hydrated.corrupt,
  };

  const timers: { confirm: number | null; undo: number | null } = {
    confirm: null,
    undo: null,
  };

  const clearTimer = (which: 'confirm' | 'undo') => {
    const id = timers[which];
    if (id !== null && typeof window !== 'undefined') {
      window.clearTimeout(id);
      timers[which] = null;
    }
  };

  const emit = () => deps.onStateChange({ ...snapshot });

  const applyEvent = (
    event: { type: 'UTTERANCE'; text: string } | { type: 'TIMEOUT'; key: 'confirm' | 'undo' },
    startedPerfMs?: number
  ) => {
    const now = clock();
    const disclose = canDisclose(flags);
    const { state: nextState, effects } = reduce(state, event, {
      now,
      canDisclose: disclose,
      windowMinutes: Math.round(CLAIM_WINDOW_MS / 60_000),
      maxAmount: MAX_AMOUNT_RUPEES,
      lang: flags.lang,
    });
    state = nextState;

    const interpreted = interpretEffects(effects, {
      privateMode: flags.privateMode,
      showFigures: flags.showFigures,
      presentClaim,
      presentKey,
      now,
      lang: flags.lang,
    });

    for (const which of interpreted.cancel) {
      clearTimer(which);
      if (which === 'confirm') {
        snapshot.confirmMs = null;
        snapshot.confirmStartedAt = null;
      } else {
        snapshot.undoMs = null;
        snapshot.undoStartedAt = null;
      }
    }

    for (const sched of interpreted.schedule) {
      clearTimer(sched.which);
      if (sched.which === 'confirm') {
        snapshot.confirmMs = sched.ms;
        snapshot.confirmStartedAt = now;
      } else {
        snapshot.undoMs = sched.ms;
        snapshot.undoStartedAt = now;
      }
      if (typeof window !== 'undefined') {
        const myTimerToken = timerToken;
        timers[sched.which] = window.setTimeout(() => {
          timers[sched.which] = null;
          if (myTimerToken !== timerToken) return;
          if (sched.which === 'confirm') {
            snapshot.confirmMs = null;
            snapshot.confirmStartedAt = null;
          } else {
            snapshot.undoMs = null;
            snapshot.undoStartedAt = null;
          }
          applyEvent({ type: 'TIMEOUT', key: sched.which });
        }, sched.ms);
      }
    }

    if (interpreted.claimResults.length > 0) {
      const latest = interpreted.claimResults[interpreted.claimResults.length - 1] ?? null;
      snapshot.claimResult = latest;
      if (latest?.status === 'LESS' || latest?.status === 'MORE') {
        deps.onSoundCue('difference');
      } else if (latest) {
        deps.onSoundCue('alertSeen');
      }
    }

    if (interpreted.writes.length > 0) {
      if (!persistLedgerEntries(state.ledger)) {
        snapshot.storageBlocked = true;
      }
      deps.onSoundCue('saved');
    }

    if (interpreted.voids.length > 0) {
      if (!persistLedgerEntries(state.ledger)) {
        snapshot.storageBlocked = true;
      }
      deps.onSoundCue('undo');
    }

    if (interpreted.transcript.length > 0) {
      snapshot.answerText = interpreted.transcript.map((item) => item.shown).join(' ');
    }

    if (interpreted.speech) {
      snapshot.lastSpeech = interpreted.speech;
      if (startedPerfMs !== undefined && typeof performance !== 'undefined') {
        snapshot.answerStartMs = Math.round(performance.now() - startedPerfMs);
      }
      deps.onSpeakingChange?.(true, 0);
      const mySpeakToken = ++speakToken;
      let ticks = 0;
      void deps.tts
        .speak(interpreted.speech, {
          lang: flags.lang === 'hi' ? 'hi-IN' : 'en-IN',
          onBoundary: () => {
            ticks += 1;
            if (mySpeakToken === speakToken) {
              deps.onSpeakingChange?.(true, ticks);
            }
          },
        })
        .finally(() => {
          if (mySpeakToken === speakToken) {
            deps.onSpeakingChange?.(false, ticks);
          }
        });
      deps.onAnnouncement(interpreted.speech, {
        assertive: state.phase === 'AWAIT_CONFIRM',
        name: state.lastCustomerName,
      });
    } else if (snapshot.answerText && event.type === 'UTTERANCE') {
      deps.onAnnouncement(snapshot.answerText, {
        assertive: state.phase === 'AWAIT_CONFIRM',
        name: state.lastCustomerName,
      });
    }

    snapshot.engineState = state;
    emit();
  };

  // Probe whether localStorage works at startup so blocked-storage notice shows immediately.
  if (typeof window !== 'undefined' && !isStorageAvailable()) {
    snapshot.storageBlocked = true;
  }

  return {
    getSnapshot: () => ({ ...snapshot }),

    dispatchUtterance(rawText: string) {
      const startedPerfMs = typeof performance !== 'undefined' ? performance.now() : undefined;
      const meta = matchMeta(rawText);
      if (meta) {
        deps.onMetaCommand(meta);
        return;
      }
      applyEvent({ type: 'UTTERANCE', text: rawText }, startedPerfMs);
    },

    syncSettings(nextFlags: { privateMode: boolean; showFigures: boolean; lang: Lang }) {
      const nextCan = canDisclose(nextFlags);
      const flip = disclosureFlipUtterance(prevCan, nextCan, state.phase);
      flags = { ...nextFlags };
      prevCan = nextCan;
      if (flip) {
        applyEvent({ type: 'UTTERANCE', text: flip });
      }
    },

    addAlert(rawAlert: unknown): SanitizedAlert | null {
      const clean = sanitizeAlert(rawAlert, MAX_AMOUNT_RUPEES);
      if (!clean) return null;
      state = { ...state, alerts: [clean, ...state.alerts] };
      snapshot.engineState = state;
      emit();
      return clean;
    },

    resetLedger() {
      clearTimer('confirm');
      clearTimer('undo');
      state = {
        ...state,
        phase: 'IDLE',
        ledger: [],
        pendingEntry: null,
        undoEntryId: null,
        lastReceipt: null,
      };
      snapshot = {
        ...snapshot,
        engineState: state,
        confirmMs: null,
        confirmStartedAt: null,
        undoMs: null,
        undoStartedAt: null,
      };
      if (!persistLedgerEntries([])) {
        snapshot.storageBlocked = true;
      }
      emit();
    },

    replayLastSpeech() {
      if (!snapshot.lastSpeech || !flags.privateMode) return;
      deps.onSpeakingChange?.(true, 0);
      const mySpeakToken = ++speakToken;
      let ticks = 0;
      void deps.tts
        .speak(snapshot.lastSpeech, {
          lang: flags.lang === 'hi' ? 'hi-IN' : 'en-IN',
          onBoundary: () => {
            ticks += 1;
            if (mySpeakToken === speakToken) {
              deps.onSpeakingChange?.(true, ticks);
            }
          },
        })
        .finally(() => {
          if (mySpeakToken === speakToken) {
            deps.onSpeakingChange?.(false, ticks);
          }
        });
    },

    dispose() {
      timerToken += 1;
      speakToken += 1;
      clearTimer('confirm');
      clearTimer('undo');
      deps.tts.cancel();
    },
  };
}

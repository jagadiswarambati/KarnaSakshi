import {
  EARCONS,
  INTRO_BREATH,
  MASTER_GAIN_MAX,
  type EarconSpec,
  type EarconStep,
} from '../logic/earconSpecs.js';
import { safeGet, safeSet } from '../logic/storage.js';
import type { EarconName, EarconPlayResult, EarconPort } from '../ports.d.ts';

const MUTE_KEY = 'ks:mute';
const MASTER_LOWPASS_HZ = 6000;

const CAPTIONS: Record<EarconName | 'introBreath', string> = {
  trigger: 'soft click: trigger',
  listening: 'soft chime: listening',
  alertSeen: 'two-tone: alert seen',
  difference: 'soft low tone: difference',
  saved: 'chime: saved',
  undo: 'whoosh: undo',
  introBreath: 'soft breath: intro',
};

function hasUserGesture(manualFlag: boolean): boolean {
  if (manualFlag) return true;
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { userActivation?: { hasBeenActive: boolean } };
  return Boolean(nav.userActivation?.hasBeenActive);
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    channel[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function scheduleSineStep(
  ctx: AudioContext,
  master: AudioNode,
  step: EarconStep,
  baseTime: number,
  targetGain: number
): void {
  const start = baseTime + step.offsetMs / 1000;
  const dur = step.durationMs / 1000;
  const end = start + dur;
  const freqs = step.freqsHz ?? (step.freqHz ? [step.freqHz] : [step.freqStartHz ?? 440]);

  for (const freq of freqs) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (step.freqEndHz !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, step.freqEndHz), end);
    }

    const attack = (step.attackMs ?? 8) / 1000;
    const peak = Math.min(MASTER_GAIN_MAX, targetGain) / freqs.length;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peak, Math.min(end, start + attack));
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(end + 0.01);
  }
}

function scheduleNoiseStep(
  ctx: AudioContext,
  master: AudioNode,
  step: EarconStep,
  baseTime: number,
  targetGain: number
): void {
  const start = baseTime + step.offsetMs / 1000;
  const dur = step.durationMs / 1000;
  const end = start + dur;
  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, dur);

  const filter = ctx.createBiquadFilter();
  if (step.type === 'bandpass-noise') {
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(step.freqStartHz ?? 2000, start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, step.freqEndHz ?? 400), end);
  } else {
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, start);
  }

  const g = ctx.createGain();
  const peak = Math.min(MASTER_GAIN_MAX, targetGain);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(peak, start + Math.min(0.12, dur * 0.4));
  g.gain.exponentialRampToValueAtTime(0.0001, end);

  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(start);
  src.stop(end + 0.01);
}

/**
 * Create a Web Audio earcon synthesizer behind EarconPort.
 */
export function createEarconAdapter(): EarconPort {
  let muted = Boolean(safeGet<boolean>(MUTE_KEY, true));
  let listening = false;
  let gestured = false;
  let audioCtx: AudioContext | null = null;
  let masterFilter: BiquadFilterNode | null = null;
  const activeTimers = new Set<number>();

  const ensureGraph = (): { ctx: AudioContext; out: BiquadFilterNode } | null => {
    if (typeof window === 'undefined' || typeof AudioContext === 'undefined') {
      return null;
    }
    if (!audioCtx) {
      try {
        // AudioContext may fail if browser blocks audio creation.
        audioCtx = new AudioContext();
        const masterGain = audioCtx.createGain();
        masterGain.gain.value = MASTER_GAIN_MAX;
        masterFilter = audioCtx.createBiquadFilter();
        masterFilter.type = 'lowpass';
        masterFilter.frequency.value = MASTER_LOWPASS_HZ;
        masterFilter.connect(masterGain);
        masterGain.connect(audioCtx.destination);
      } catch {
        audioCtx = null;
        masterFilter = null;
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {
        // Ignore resume errors when browser policy prevents playback.
      });
    }
    return masterFilter ? { ctx: audioCtx, out: masterFilter } : null;
  };

  const playSpec = (spec: EarconSpec, caption: string): EarconPlayResult => {
    if (muted || listening || !hasUserGesture(gestured)) {
      return { played: false, caption, done: Promise.resolve() };
    }
    const graph = ensureGraph();
    if (!graph) {
      return { played: false, caption, done: Promise.resolve() };
    }

    const baseTime = graph.ctx.currentTime + 0.005;
    for (const step of spec.steps) {
      if (step.type === 'sine') {
        scheduleSineStep(graph.ctx, graph.out, step, baseTime, spec.gain);
      } else {
        scheduleNoiseStep(graph.ctx, graph.out, step, baseTime, spec.gain);
      }
    }

    const done = new Promise<void>((resolve) => {
      const id = window.setTimeout(() => {
        activeTimers.delete(id);
        resolve();
      }, spec.durationMs);
      activeTimers.add(id);
    });
    return { played: true, caption, done };
  };

  return {
    play(name: EarconName) {
      return playSpec(EARCONS[name], CAPTIONS[name]);
    },

    playIntroBreath() {
      return playSpec(INTRO_BREATH, CAPTIONS.introBreath);
    },

    setMuted(nextMuted: boolean) {
      muted = Boolean(nextMuted);
      safeSet(MUTE_KEY, muted);
    },

    isMuted() {
      return muted;
    },

    setListening(isListening: boolean) {
      listening = Boolean(isListening);
    },

    markGesture() {
      gestured = true;
    },

    dispose() {
      for (const id of activeTimers) {
        window.clearTimeout(id);
      }
      activeTimers.clear();
      if (audioCtx) {
        void audioCtx.close().catch(() => {
          // Ignore close errors on already-closed AudioContext.
        });
        audioCtx = null;
        masterFilter = null;
      }
    },
  };
}

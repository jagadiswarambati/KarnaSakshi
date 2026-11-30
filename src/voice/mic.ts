import { createVad } from '../logic/vad.js';
import type { MicPort, MicReading } from '../ports.d.ts';

const FFT_SIZE = 1024;
const MIN_DB = -90;

/**
 * Compute RMS level in dBFS from time-domain audio samples.
 */
function computeRmsDb(samples: Float32Array<ArrayBuffer>): number {
  let sumSq = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const sample = samples[i] ?? 0;
    sumSq += sample * sample;
  }
  const rms = Math.sqrt(sumSq / Math.max(1, samples.length));
  if (rms <= 1e-6) return MIN_DB;
  return Math.max(MIN_DB, Math.min(0, 20 * Math.log10(rms)));
}

/**
 * Create a live microphone level meter + VAD adapter behind MicPort.
 * Requests getUserMedia ONLY on an explicit call from a user gesture.
 */
export function createMicAdapter(): MicPort {
  let stream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let sourceNode: MediaStreamAudioSourceNode | null = null;
  let analyser: AnalyserNode | null = null;
  let rafId: number | null = null;
  let active = false;
  let statusCb: ((status: 'meter_unavailable' | 'active') => void) | undefined;

  const stop = () => {
    active = false;
    if (rafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (sourceNode) {
      try {
        // Disconnect cleanly before closing AudioContext.
        sourceNode.disconnect();
      } catch {
        // Ignore disconnect failures.
      }
      sourceNode = null;
    }
    analyser = null;
    if (stream) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      stream = null;
    }
    if (audioCtx) {
      void audioCtx.close().catch(() => {
        // Ignore close errors on already-closed AudioContext.
      });
      audioCtx = null;
    }
  };

  return {
    isActive() {
      return active;
    },

    notifyAudioCaptureError() {
      if (active) {
        stop();
      }
      statusCb?.('meter_unavailable');
    },

    stop,

    async start(
      onReading: (reading: MicReading) => void,
      onStatus?: (statusKey: 'meter_unavailable' | 'active') => void
    ): Promise<boolean> {
      stop();
      statusCb = onStatus;

      if (
        typeof window === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof AudioContext === 'undefined'
      ) {
        onStatus?.('meter_unavailable');
        return false;
      }

      try {
        // Permission is requested only because start() is invoked from an explicit user gesture.
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
        });
      } catch {
        // Mic meter can be unavailable on some Android browsers while SpeechRecognition runs.
        stop();
        onStatus?.('meter_unavailable');
        return false;
      }

      try {
        // AudioContext construction can throw if blocked by autoplay/policy restrictions.
        audioCtx = new AudioContext();
        sourceNode = audioCtx.createMediaStreamSource(stream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = FFT_SIZE;
        sourceNode.connect(analyser);
      } catch {
        stop();
        onStatus?.('meter_unavailable');
        return false;
      }

      const vad = createVad();
      const buffer = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      active = true;
      onStatus?.('active');

      const tick = () => {
        if (!active || !analyser) return;
        analyser.getFloatTimeDomainData(buffer);
        const levelDb = computeRmsDb(buffer);
        const vadRes = vad.push(levelDb, performance.now());
        onReading({
          levelDb,
          vadState: vadRes.state,
          floorDb: vadRes.floorDb,
        });
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
      return true;
    },
  };
}

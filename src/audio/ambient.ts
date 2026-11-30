export const AMBIENT_NOTE = 'Simulated noise. It may lower recognition accuracy.';

export interface AmbientNoisePort {
  start: () => boolean;
  stop: () => void;
  isRunning: () => boolean;
  note: string;
}

/**
 * Procedural low-level bazaar ambient noise (band-limited noise with slow tremolo)
 * built in Web Audio with no external audio files.
 */
export function createAmbientNoiseAdapter(): AmbientNoisePort {
  let ctx: AudioContext | null = null;
  let source: AudioBufferSourceNode | null = null;
  let lfo: OscillatorNode | null = null;
  let running = false;

  const stop = () => {
    running = false;
    if (source) {
      try {
        // Stopping a buffer source that never started can throw InvalidStateError.
        source.stop();
        source.disconnect();
      } catch {
        // Ignore stop errors during cleanup.
      }
      source = null;
    }
    if (lfo) {
      try {
        lfo.stop();
        lfo.disconnect();
      } catch {
        // Ignore LFO stop errors during cleanup.
      }
      lfo = null;
    }
    if (ctx) {
      void ctx.close().catch(() => {
        // Ignore close errors if already closed.
      });
      ctx = null;
    }
  };

  return {
    note: AMBIENT_NOTE,

    isRunning() {
      return running;
    },

    stop,

    start() {
      stop();
      if (typeof window === 'undefined' || typeof AudioContext === 'undefined') {
        return false;
      }
      try {
        // AudioContext must be initiated from a user gesture.
        ctx = new AudioContext();
        const length = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < length; i += 1) {
          data[i] = Math.random() * 2 - 1;
        }

        source = ctx.createBufferSource();
        source.buffer = buf;
        source.loop = true;

        const bandpass = ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.value = 780;
        bandpass.Q.value = 0.8;

        const baseGain = ctx.createGain();
        baseGain.gain.value = 0.045;

        lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.35;
        const lfoDepth = ctx.createGain();
        lfoDepth.gain.value = 0.02;

        lfo.connect(lfoDepth);
        lfoDepth.connect(baseGain.gain);

        source.connect(bandpass);
        bandpass.connect(baseGain);
        baseGain.connect(ctx.destination);

        source.start();
        lfo.start();
        running = true;
        return true;
      } catch {
        stop();
        return false;
      }
    },
  };
}
